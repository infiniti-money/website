import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const base = process.argv[2] || "http://127.0.0.1:5175";
assert.equal(new URL(base).hostname, "127.0.0.1", "WebKit chỉ được chạy trên local preview");
assert(process.env.PLAYWRIGHT_MODULE, "Playwright runner is required");
const { webkit } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser = await webkit.launch({ headless: true });
const failures = [];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const context = await browser.newContext({
      viewport,
      colorScheme: "light",
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.origin === base ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    page.on("pageerror", error => failures.push(error.message));
    try {
      const home = await page.goto(base + "/", { waitUntil: "domcontentloaded" });
      assert.equal(home?.status(), 200, "home route");
      assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      assert.notEqual(focus, "none", "keyboard focus must remain visible");
      await page.getByRole("button", { name: /Giao diện:/ }).click();
      await page.getByRole("button", { name: /Giao diện:/ }).click();
      await page.waitForFunction(() => document.documentElement.dataset.infinitiTheme === "dark");
      await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      const services = await page.goto(base + "/dich-vu", { waitUntil: "domcontentloaded" });
      assert.equal(services?.status(), 200, "service route");
      await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      await page.goto(base + "/lich-ky-thuat", { waitUntil: "domcontentloaded" });
      await page.getByRole("link", { name: "Đăng nhập để xem lịch" }).waitFor();
      await page.goto(base + "/signin-with-chatgpt?return_to=%2Fadmin", { waitUntil: "domcontentloaded" });
      await page.getByRole("heading", { name: /Chào bạn, một ngày hiệu quả/ }).waitFor();
      await page.waitForFunction(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      assert.deepEqual(failures, [], "uncaught browser errors");
      console.log("PASS WebKit responsive, reduced-motion, keyboard focus and admin dashboard at " + viewport.width + "px");
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
