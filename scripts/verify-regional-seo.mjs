import assert from "node:assert/strict";
const target = new URL(process.argv[2] || "http://127.0.0.1:5175");
const base = target.origin;
// Giới hạn thời gian mỗi yêu cầu để CI không treo vô hạn.
const request = (path, options = {}) => fetch(base + path, {
  ...options, signal: AbortSignal.timeout(15000),
});
assert(
  ["localhost", "127.0.0.1"].includes(target.hostname) &&
    ["http:", "https:"].includes(target.protocol) &&
    !target.username && !target.password &&
    target.pathname === "/" && !target.search && !target.hash,
  "Local preview only.",
);
const login = await request("/signin-with-chatgpt?return_to=/", {
  redirect: "manual",
});
assert([200, 302, 303, 307, 308].includes(login.status), "Preview login failed");
const cookiePairs = login.headers.getSetCookie().map((c) => c.split(";")[0].trim());
assert(cookiePairs.length > 0 && cookiePairs.every((pair) => {
  const separator = pair.indexOf("=");
  return separator > 0 && /^[!#$%&\x27*+.^_`|~0-9A-Za-z-]+$/.test(pair.slice(0, separator)) &&
    pair.slice(separator + 1).trim().length > 0;
}), "Preview login did not return valid cookies");
// Từ chối cookie trùng tên để tránh xác thực mơ hồ.
assert.equal(new Set(cookiePairs.map((pair) => pair.slice(0, pair.indexOf("=")))).size,
  cookiePairs.length, "Preview login returned duplicate cookie names");
const cookie = cookiePairs.join("; ");
const headers = { cookie, "Content-Type": "application/json", origin: base };
let checks = 0;
function pass(name) {
  checks++;
  console.log("PASS " + name);
}
async function get(path) {
  const r = await request(path, { headers, redirect: "error" });
  assert.equal(r.status, 200, path);
  return r;
}
const admin = await (await get("/api/admin/data")).json(),
  regional = admin.posts.filter((p) => p.area_key && p.status === "published");
assert.equal(regional.length, 220, "39 current + 116 previous + 32 earlier + 10 district + 23 Ecopark");
const communes = regional.filter((p) => p.area_key.startsWith("moi-"));
assert.equal(communes.length, 39);
assert.equal(communes.filter((p) => p.title.includes("xã ")).length, 33);
assert.equal(communes.filter((p) => p.title.includes("phường ")).length, 6);
assert.equal(regional.filter((p) => p.area_key.startsWith("cu-")).length, 116);
assert.equal(regional.filter((p) => p.area_key.startsWith("truoc-2024-")).length, 32);
assert.equal(regional.filter((p) => p.area_key.startsWith("huyen-")).length, 10);
assert(regional.every((p) => ["moi-","cu-","truoc-2024-","huyen-","ecopark-"].some((prefix) => p.area_key.startsWith(prefix))));
const ecopark = regional.filter((p) => p.area_key.startsWith("ecopark-"));
assert.equal(ecopark.length, 23, "23 Ecopark location articles");
assert.equal(new Set(ecopark.map((p) => p.slug)).size, 23);
assert(ecopark.every((p) => p.category === "Dịch vụ tại Hưng Yên"));

const names = regional.map((p) =>
  p.title.replace(/^.*? tại /, "").normalize("NFC").trim().toLocaleLowerCase("vi"),
);
assert.equal(new Set(names).size, names.length, "No duplicate displayed locality names");
assert(!admin.posts.some((p) => "body" in p));
for (const p of regional) {
  assert(JSON.parse(p.tags).length >= 8);
  assert(p.seo_title && p.seo_description);
  assert(p.title.length <= 180);
  assert(p.excerpt.length <= 400);
  assert(!/\([^)]*\)|\s+cũ$/iu.test(p.title), "No old-name suffix in titles");
}
pass("distinct locality articles, district coverage, SEO and lightweight summaries");
const list = await (await get("/bai-viet?category=regional")).text();
assert(list.includes(`<b>${regional.length}</b>`));
assert.equal((list.match(/class="post-card"/g) || []).length, 12);
const second = await (await get("/bai-viet?category=regional&page=2")).text();
const cards = (s) =>
  [...s.matchAll(/class="post-card" href="([^"]+)"/g)].map((m) => m[1]);
assert.equal(cards(second).length, 12);
assert(!cards(second).some((s) => cards(list).includes(s)));
pass("public list paginates with non-overlapping pages");
const search = await (
  await get("/bai-viet?q=yen%20my&category=regional")
).text();
assert(search.includes("Yên Mỹ"));
assert.match(search, /<meta name="robots" content="noindex, follow"/);
pass("accent-free search works and search-result duplicates are not indexed");
const partial = communes[0];
assert(partial);
const page = await (await get("/bai-viet/" + partial.slug)).text();
assert(page.includes(partial.title.replace(/^.*? tại /, "")));
assert(!page.includes("Địa danh được đối chiếu"));
assert(!page.includes("Theo khoản"));
assert(!page.includes("đối chiếu tên cũ và tên sau sáp nhập"));
assert(!page.includes("(cũ,"));
assert(page.includes("Tag bài viết"));
const data = [
  ...page.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ),
].map((m) => JSON.parse(m[1]));
assert(data.some((d) => d["@graph"].some((n) => n["@type"] === "BlogPosting")));
assert(
  data.some((d) => d["@graph"].some((n) => n["@type"] === "BreadcrumbList")),
);
pass(
  "clean locality copy and Article/Breadcrumb structured data are present",
);
const xml = await (await get("/sitemap.xml")).text();
assert(xml.includes("<loc>https://infiniti-seller.supertulip11.chatgpt.site/san-pham</loc>"));
const catalog=await (await get("/san-pham")).text();
assert(!/<meta name="robots" content="noindex/.test(catalog));
assert.match(await (await get("/san-pham?q=may+in")).text(),/<meta name="robots" content="noindex, follow"/);
pass("catalog canonical and filtered noindex");
for (const p of regional) assert(xml.includes("/bai-viet/" + p.slug));
assert(!xml.includes("/admin"));
const robots = await (await get("/robots.txt")).text();
assert(robots.includes("Disallow: /admin"));
assert(
  robots.includes(
    "Sitemap: https://infiniti-seller.supertulip11.chatgpt.site/sitemap.xml",
  ),
);
pass(
  "sitemap covers every published locality and robots excludes administration",
);
assert.equal(
  (await request("/api/admin/posts/" + partial.id, { redirect: "error" })).status,
  401,
);
const detail = (await (await get("/api/admin/posts/" + partial.id)).json())
  .post;
assert(detail.body && detail.area_key);
pass("full article body loads separately behind owner authentication");
const original = { ...detail, tags: JSON.parse(detail.tags) };
let testFailure;
try {
  const patch = await request("/api/admin/posts/" + partial.id, {
    method: "PATCH",
    redirect: "error",
    headers,
    body: JSON.stringify({ ...original, status: "draft" }),
  });
  assert.equal(patch.status, 200, "Không thể chuyển bài viết preview sang bản nháp");
  assert.equal(
    (await request("/bai-viet/" + partial.slug, { headers, redirect: "error" })).status,
    404,
  );
  assert(
    !(await (await get("/sitemap.xml")).text()).includes(
      "/bai-viet/" + partial.slug,
    ),
  );
  const stored = (await (await get("/api/admin/posts/" + partial.id)).json())
    .post;
  assert.equal(stored.status, "draft");
  assert.equal(stored.tags, detail.tags);
  pass(
    "owner edits survive seeded reads and drafts disappear from sitemap and public routes",
  );
} catch (error) {
  testFailure = error;
  throw error;
} finally {
  try {
  const restored = await request("/api/admin/posts/" + partial.id, {
    method: "PATCH",
    redirect: "error",
    headers,
    body: JSON.stringify(original),
  });
  assert.equal(restored.status, 200, "Không thể phục hồi bài viết preview");
  const verified = (await (await get("/api/admin/posts/" + partial.id)).json()).post;
  assert.equal(verified.status, detail.status, "Trạng thái sau phục hồi");
  assert.equal(verified.tags, detail.tags, "Tags sau phục hồi");
  assert(verified.body === detail.body, "Nội dung sau phục hồi không khớp");
  } catch (restoreError) {
    if (testFailure) {
      throw new AggregateError([testFailure, restoreError], "Kiểm thử và phục hồi preview đều thất bại");
    }
    throw restoreError;
  }
}
assert.equal(
  (await request("/gioi-thieu", { headers, redirect: "manual" })).status,
  307,
);
pass("company introduction redirect still works with hundreds of posts");
console.log(`${checks} regional and SEO checks passed.`);
