import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REQUIRED = [
  "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN",
  "STAGING_D1_DATABASE_NAME", "STAGING_D1_DATABASE_ID",
  "STAGING_RESTORE_D1_DATABASE_NAME", "STAGING_RESTORE_D1_DATABASE_ID",
  "STAGING_R2_BUCKET", "STAGING_RESTORE_R2_BUCKET", "STAGING_REHEARSAL_CONFIRMATION",
];

export function validateStagingEnvironment(env) {
  const missing = REQUIRED.filter(key => !String(env[key] || "").trim());
  if (missing.length) throw new Error("Missing staging-only settings: " + missing.join(", "));
  if (env.STAGING_REHEARSAL_CONFIRMATION !== "I_CONFIRM_STAGING_ONLY") {
    throw new Error("Explicit staging confirmation is required.");
  }
  const sourceDb = String(env.STAGING_D1_DATABASE_NAME);
  const restoreDb = String(env.STAGING_RESTORE_D1_DATABASE_NAME);
  const sourceBucket = String(env.STAGING_R2_BUCKET);
  const restoreBucket = String(env.STAGING_RESTORE_R2_BUCKET);
  const sourceId = String(env.STAGING_D1_DATABASE_ID);
  const restoreId = String(env.STAGING_RESTORE_D1_DATABASE_ID);
  const stagingName = value => /^(staging|stg)[-_]/i.test(value) && !/(prod|production|live|main)/i.test(value);
  if (!stagingName(sourceDb) || !stagingName(restoreDb) || !/restore/i.test(restoreDb)) {
    throw new Error("D1 names must be staging-prefixed; restore database must be marked restore.");
  }
  if (!stagingName(sourceBucket) || !stagingName(restoreBucket) || !/restore/i.test(restoreBucket)) {
    throw new Error("R2 buckets must be staging-prefixed; restore bucket must be marked restore.");
  }
  if (sourceId === restoreId || sourceDb === restoreDb || sourceBucket === restoreBucket) {
    throw new Error("Source and restore D1/R2 resources must be distinct.");
  }
  if (!/^[a-f0-9-]{36}$/i.test(sourceId) || !/^[a-f0-9-]{36}$/i.test(restoreId)) {
    throw new Error("D1 database IDs must be UUIDs.");
  }
  return { sourceDb, restoreDb, sourceBucket, restoreBucket, sourceId, restoreId };
}

function runWrangler(args) {
  return execFileSync("pnpm", ["exec", "wrangler", ...args], {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: process.env, maxBuffer: 32 * 1024 * 1024,
  });
}
function parseJsonOutput(output) {
  const start = output.indexOf("[\n");
  const end = output.lastIndexOf("]");
  if (start < 0 || end < start) throw new Error("Wrangler JSON output could not be parsed.");
  return JSON.parse(output.slice(start, end + 1));
}
function rowsFrom(node, key, rows = []) {
  if (Array.isArray(node)) {
    for (const item of node) rowsFrom(item, key, rows);
  } else if (node && typeof node === "object") {
    if (Object.hasOwn(node, key)) rows.push(node);
    for (const value of Object.values(node)) {
      if (value && typeof value === "object") rowsFrom(value, key, rows);
    }
  }
  return rows;
}
function queryRows(database, configPath, sql) {
  const output = runWrangler(["d1", "execute", database, "--remote", "--command", sql, "--json", "--config", configPath]);
  return rowsFrom(parseJsonOutput(output), "name").filter(row => typeof row.name === "string");
}
function queryScalar(database, configPath, sql, key) {
  const output = runWrangler(["d1", "execute", database, "--remote", "--command", sql, "--json", "--config", configPath]);
  const rows = rowsFrom(parseJsonOutput(output), key);
  if (!rows.length) throw new Error("D1 query did not return " + key);
  return Number(rows[0][key]);
}
function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

async function selfTest() {
  const valid = {
    CLOUDFLARE_ACCOUNT_ID: "account", CLOUDFLARE_API_TOKEN: "not-used",
    STAGING_D1_DATABASE_NAME: "staging-website",
    STAGING_D1_DATABASE_ID: "11111111-1111-4111-8111-111111111111",
    STAGING_RESTORE_D1_DATABASE_NAME: "staging-restore-website",
    STAGING_RESTORE_D1_DATABASE_ID: "22222222-2222-4222-8222-222222222222",
    STAGING_R2_BUCKET: "staging-website-assets",
    STAGING_RESTORE_R2_BUCKET: "staging-restore-assets",
    STAGING_REHEARSAL_CONFIRMATION: "I_CONFIRM_STAGING_ONLY",
  };
  assert.equal(validateStagingEnvironment(valid).sourceDb, "staging-website");
  assert.throws(() => validateStagingEnvironment({ ...valid, STAGING_REHEARSAL_CONFIRMATION: "" }), /Missing staging-only settings/);
  assert.throws(() => validateStagingEnvironment({ ...valid, STAGING_D1_DATABASE_NAME: "production-db" }), /staging-prefixed/);
  assert.throws(() => validateStagingEnvironment({ ...valid, STAGING_RESTORE_D1_DATABASE_ID: valid.STAGING_D1_DATABASE_ID }), /distinct/);
  assert.throws(() => validateStagingEnvironment({ ...valid, STAGING_RESTORE_R2_BUCKET: "staging-restore-assets", STAGING_R2_BUCKET: "staging-restore-assets" }), /distinct/);
  assert.throws(() => validateStagingEnvironment({ ...valid, STAGING_RESTORE_D1_DATABASE_NAME: "restore-production" }), /staging-prefixed/);
  console.log("6 staging safety self-tests passed; no remote calls were made.");
}

if (process.argv.includes("--self-test")) {
  await selfTest();
} else {
  const resources = validateStagingEnvironment(process.env);
  const work = mkdtempSync(join(tmpdir(), "website-staging-rehearsal-"));
  const configPath = join(work, "wrangler-staging.json");
  const dumpPath = join(work, "d1-staging-backup.sql");
  const sourceObject = join(work, "r2-source.txt");
  const sourceDownload = join(work, "r2-source-download.txt");
  const restoreDownload = join(work, "r2-restore-download.txt");
  const runId = String(process.env.GITHUB_RUN_ID || Date.now());
  const attempt = String(process.env.GITHUB_RUN_ATTEMPT || "1");
  const objectKey = "qa/rehearsal/" + runId + "-" + attempt + ".txt";
  const sourceObjectPath = resources.sourceBucket + "/" + objectKey;
  const restoreObjectPath = resources.restoreBucket + "/" + objectKey;
  let sourceObjectCreated = false;
  let restoreObjectCreated = false;
  let primaryError;
  const summary = { environment: "staging", d1Backup: false, d1Restore: false, d1Rollback: false, r2Backup: false, r2Restore: false, rollbackCleanup: false };

  writeFileSync(configPath, JSON.stringify({
    name: "website-staging-rehearsal",
    compatibility_date: "2026-12-01",
    account_id: process.env.CLOUDFLARE_ACCOUNT_ID,
    d1_databases: [
      { binding: "STAGING_DB", database_name: resources.sourceDb, database_id: resources.sourceId },
      { binding: "RESTORE_DB", database_name: resources.restoreDb, database_id: resources.restoreId },
    ],
    r2_buckets: [
      { binding: "STAGING_BUCKET", bucket_name: resources.sourceBucket },
      { binding: "RESTORE_BUCKET", bucket_name: resources.restoreBucket },
    ],
  }, null, 2));

  try {
    runWrangler(["d1", "execute", resources.sourceDb, "--remote", "--command", "SELECT 1 AS ok", "--json", "--config", configPath]);
    const restoreCount = queryScalar(
      resources.restoreDb, configPath,
      "SELECT COUNT(*) AS table_count FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'",
      "table_count",
    );
    if (restoreCount !== 0) throw new Error("Restore D1 must be empty; refusing to overwrite it.");

    runWrangler(["d1", "export", resources.sourceDb, "--remote", "--output", dumpPath, "--skip-confirmation", "--config", configPath]);
    if (!existsSync(dumpPath) || readFileSync(dumpPath).length === 0) throw new Error("D1 backup export is empty.");
    summary.d1Backup = true;
    runWrangler(["d1", "execute", resources.restoreDb, "--remote", "--file", dumpPath, "--yes", "--config", configPath]);
    const sourceTables = queryRows(resources.sourceDb, configPath,
      "SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").map(row => row.name).sort();
    assert(sourceTables.length > 0, "Source staging D1 has no application tables; refusing an empty rehearsal.");
    const restoredTables = queryRows(resources.restoreDb, configPath,
      "SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").map(row => row.name).sort();
    assert.deepEqual(restoredTables, sourceTables, "D1 restore table inventory differs from source.");
    summary.d1Restore = true;
    runWrangler([
      "d1", "execute", resources.restoreDb, "--remote",
      "--command",
      "DROP TABLE IF EXISTS __qa_rollback_probe; CREATE TABLE __qa_rollback_probe (id TEXT PRIMARY KEY); INSERT INTO __qa_rollback_probe (id) VALUES ('staging-rehearsal'); DROP TABLE __qa_rollback_probe;",
      "--yes", "--config", configPath,
    ]);
    const rollbackProbe = queryRows(resources.restoreDb, configPath,
      "SELECT name FROM sqlite_schema WHERE type='table' AND name='__qa_rollback_probe'");
    assert.equal(rollbackProbe.length, 0, "D1 staging rollback probe was not removed.");
    summary.d1Rollback = true;
    summary.d1TableCount = sourceTables.length;
    summary.d1BackupBytes = readFileSync(dumpPath).length;

    const payload = Buffer.from("infiniti-website-staging-r2-rehearsal:" + runId + ":" + attempt + "\n");
    writeFileSync(sourceObject, payload);
    const expectedHash = sha256(sourceObject);
    runWrangler(["r2", "object", "put", sourceObjectPath, "--file", sourceObject, "--remote", "--config", configPath, "--content-type", "text/plain"]);
    sourceObjectCreated = true;
    runWrangler(["r2", "object", "get", sourceObjectPath, "--file", sourceDownload, "--remote", "--config", configPath]);
    assert.equal(sha256(sourceDownload), expectedHash, "R2 source checksum mismatch.");
    summary.r2Backup = true;
    runWrangler(["r2", "object", "put", restoreObjectPath, "--file", sourceDownload, "--remote", "--config", configPath, "--content-type", "text/plain"]);
    restoreObjectCreated = true;
    runWrangler(["r2", "object", "get", restoreObjectPath, "--file", restoreDownload, "--remote", "--config", configPath]);
    assert.equal(sha256(restoreDownload), expectedHash, "R2 restore checksum mismatch.");
    summary.r2Restore = true;
    summary.r2Sha256 = expectedHash;
  } catch (error) {
    primaryError = error;
  }

  const cleanupErrors = [];
  for (const [created, objectPath] of [[restoreObjectCreated, restoreObjectPath], [sourceObjectCreated, sourceObjectPath]]) {
    if (!created) continue;
    try { runWrangler(["r2", "object", "delete", objectPath, "--remote", "--force", "--config", configPath]); }
    catch { cleanupErrors.push(objectPath); }
  }
  summary.rollbackCleanup = cleanupErrors.length === 0;
  mkdirSync(".sites-runtime", { recursive: true });
  writeFileSync(".sites-runtime/staging-rehearsal-summary.json", JSON.stringify(summary, null, 2));
  rmSync(work, { recursive: true, force: true });

  if (primaryError) throw primaryError;
  if (cleanupErrors.length) throw new Error("R2 temporary object cleanup failed; inspect staging prefix qa/rehearsal.");
  assert(summary.d1Backup && summary.d1Restore && summary.d1Rollback && summary.r2Backup && summary.r2Restore && summary.rollbackCleanup,
    "Staging backup/restore rehearsal did not complete.");
  console.log("Staging backup/restore rehearsal completed: " + JSON.stringify(summary));
}
