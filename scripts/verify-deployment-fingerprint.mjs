import assert from "node:assert/strict";
import { readDeploymentFingerprint } from "../lib/deployment-fingerprint.mjs";

const sha = "a".repeat(40);
assert.deepEqual(readDeploymentFingerprint({ CF_PAGES_COMMIT_SHA: sha }), {
  commitSha: sha,
  provider: "cloudflare-pages",
  available: true,
});
assert.equal(
  readDeploymentFingerprint({}, { VERCEL_GIT_COMMIT_SHA: sha.toUpperCase() }).provider,
  "vercel",
);
assert.equal(
  readDeploymentFingerprint({ GITHUB_SHA: "not-a-sha", COMMIT_SHA: "deadbeef" }).available,
  false,
);
assert.equal(readDeploymentFingerprint({ SECRET_KEY: "do-not-return" }).commitSha, null);
assert.equal(
  readDeploymentFingerprint({ GITHUB_SHA: "b".repeat(39) }).available,
  false,
);
assert.equal(
  readDeploymentFingerprint({ CF_PAGES_COMMIT_SHA: "c".repeat(40) }, { GITHUB_SHA: "d".repeat(40) }).commitSha,
  "c".repeat(40),
);
console.log("6 deployment fingerprint checks passed; invalid values and unrelated secrets are ignored.");
