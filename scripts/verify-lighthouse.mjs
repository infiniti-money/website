import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const base = process.argv[2] || "http://127.0.0.1:5175";
assert.equal(new URL(base).hostname, "127.0.0.1", "Lighthouse chỉ chạy trên local preview");
assert(process.env.PLAYWRIGHT_MODULE, "Playwright Chromium binary is required");
assert(process.env.LIGHTHOUSE_MODULE, "Lighthouse module is required");
assert(process.env.CHROME_LAUNCHER_PATH, "Chrome launcher is required");

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const loaded = await import(pathToFileURL(process.env.LIGHTHOUSE_MODULE).href);
const lighthouse = loaded.default || loaded.lighthouse || loaded;
const require = createRequire(import.meta.url);
const chromeLauncher = require(process.env.CHROME_LAUNCHER_PATH);
const auditIds = [
  "largest-contentful-paint", "largest-contentful-paint-element", "cumulative-layout-shift",
  "total-blocking-time", "bootup-time", "mainthread-work-breakdown", "render-blocking-resources",
  "unused-javascript", "server-response-time", "image-delivery-insight", "resource-summary",
  "third-party-summary", "color-contrast", "document-title", "meta-description", "http-status-code",
];
const runs = [];

for (let index = 0; index < 3; index += 1) {
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ["--headless", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
  });
  try {
    const result = await lighthouse(base, {
      port: chrome.port,
      logLevel: "error",
      output: "json",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    });
    assert(result?.lhr?.categories, "Lighthouse did not return category scores");
    const scores = Object.fromEntries(
      Object.entries(result.lhr.categories).map(([key, value]) => [key, value.score]),
    );
    const metrics = {
      lcpMs: result.lhr.audits["largest-contentful-paint"]?.numericValue ?? null,
      tbtMs: result.lhr.audits["total-blocking-time"]?.numericValue ?? null,
      cls: result.lhr.audits["cumulative-layout-shift"]?.numericValue ?? null,
    };
    const audits = Object.fromEntries(
      auditIds.map(key => {
        const audit = result.lhr.audits[key];
        return [key, audit ? {
          score: audit.score,
          displayValue: audit.displayValue,
          numericValue: audit.numericValue,
          explanation: audit.explanation,
        } : null];
      }),
    );
    runs.push({ fetchTime: result.lhr.fetchTime, scores, metrics, audits });
    console.log("Lighthouse run " + (index + 1) + "/3: " + JSON.stringify({ scores, metrics }));
  } finally {
    await chrome.kill();
  }
}

const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const scoreKeys = Object.keys(runs[0].scores);
const medianScores = Object.fromEntries(scoreKeys.map(key => [key, median(runs.map(run => run.scores[key]))]));
const medianMetrics = Object.fromEntries(
  Object.keys(runs[0].metrics).map(key => [key, median(runs.map(run => run.metrics[key]))]),
);
mkdirSync(".sites-runtime", { recursive: true });
writeFileSync(".sites-runtime/lighthouse-report.json", JSON.stringify({
  requestedUrl: base,
  method: "median-of-3",
  scores: medianScores,
  metrics: medianMetrics,
  runs,
}, null, 2));
console.log("Lighthouse median-of-3 scores " + JSON.stringify({ scores: medianScores, metrics: medianMetrics }));
assert(medianScores.accessibility >= 0.90, "Accessibility median below 0.90");
assert(medianScores["best-practices"] >= 0.90, "Best Practices median below 0.90");
assert(medianScores.seo >= 0.90, "SEO median below 0.90");
assert(medianScores.performance >= 0.45, "Performance median below preview floor 0.45");
if (medianScores.performance < 0.60) console.warn("Performance remains below release target 0.60; release gate is not complete.");
