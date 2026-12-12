/* Chỉ fallback ngoại tuyến tĩnh; không cache nội dung cá nhân hoặc dữ liệu động. */
const CACHE = "infiniti-offline-v2";
const PREFIX = "infiniti-offline-";
const OFFLINE = "/offline.html";
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    try {
      const response = await fetch(OFFLINE, {cache:"reload",credentials:"omit",redirect:"error"});
      if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
        const text = await response.text();
        if (text.includes("INFINITI_OFFLINE_V1")) await (await caches.open(CACHE)).put(OFFLINE,new Response(text,{headers:{"Content-Type":"text/html; charset=utf-8"}}));
      }
    } catch {}
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Dọn cache là best-effort; lỗi lưu trữ không được chặn kích hoạt.
    let keys = [];
    try { keys = await caches.keys(); } catch {}
    for (const key of keys) {
      if (!key.startsWith(PREFIX) || key === CACHE) continue;
      try { await caches.delete(key); } catch {}
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.search || !(/^\/$|^\/dich-vu\/?$|^\/san-pham\/?$|^\/bai-viet(?:\/[a-z0-9-]+)?\/?$/.test(url.pathname))) return;
  event.respondWith((async () => {
    try { return await fetch(request); }
    catch {
      let offline;
      try { offline = await caches.match(OFFLINE, {cacheName:CACHE}); }
      catch { /* Cache Storage có thể bị chặn hoặc không khả dụng. */ }
      if(offline)return new Response(offline.body,{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
      return new Response("Mất kết nối. Vui lòng thử lại khi có mạng.", {status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
    }
  })());
});
