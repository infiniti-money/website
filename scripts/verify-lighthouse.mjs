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
  mkdirSync(".sites-runtime", { recursive: true });
  writeFileSync(".sites-runtime/lighthouse-report.json", JSON.stringify({
    requestedUrl: result.lhr.requestedUrl,
    finalUrl: result.lhr.finalDisplayedUrl,
    fetchTime: result.lhr.fetchTime,
    scores,
    audits: Object.fromEntries(
      Object.entries(result.lhr.audits)
        .filter(([key]) => ["largest-contentful-paint", "largest-contentful-paint-element", "cumulative-layout-shift", "total-blocking-time", "bootup-time", "mainthread-work-breakdown", "render-blocking-resources", "unused-javascript", "server-response-time", "image-delivery-insight", "resource-summary", "third-party-summary", "color-contrast", "document-title", "meta-description", "http-status-code"].includes(key))
        .map(([key, audit]) => [key, { score: audit.score, displayValue: audit.displayValue, explanation: audit.explanation }]),
    ),
  }, null, 2));
  console.log("Lighthouse scores " + JSON.stringify(scores));
  assert(scores.accessibility >= 0.90, "Accessibility score below 0.90");
  assert(scores["best-practices"] >= 0.90, "Best Practices score below 0.90");
  assert(scores.seo >= 0.90, "SEO score below 0.90");
  assert(scores.performance >= 0.50, "Performance score below 0.50");
} finally {
  await chrome.kill();
}
