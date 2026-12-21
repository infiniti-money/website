# Nhật ký bàn giao phát triển

## 04/12/2026 — P0

- Baseline main đã xác minh: `d6c814cda54390ee262a8c0de7bb1990723a59d4` (PR #32).
- Đã đọc AGENTS.md và docs/antigravity-plan.md; tìm PR mở không có kết quả; tệp bàn giao trên main trả 404.
- Bằng chứng từ phiên trước, chưa chạy lại: [production smoke](https://github.com/infiniti-money/website/actions/runs/47157626371) đạt 4/17; 7 lỗi 404 và 6 phản hồi 401 không đạt cache policy. Chưa xác định SHA production.
- Ưu tiên: xác định cấu hình deploy và đối chiếu route nguồn với production; kiểm tra Cache-Control no-store trên phản hồi xác thực, thêm kiểm thử hồi quy. Không coi 401 là lỗi xác thực nếu hợp đồng yêu cầu 401.
- Phát triển độc lập P2/P3 trên nhánh riêng; không chờ nghiệm thu production để viết mã. Giữ kiểm tra bắt buộc trước merge; nếu main tự deploy thì giữ mã chưa nghiệm thu trên nhánh phát triển.
- Phiên này tạo tài liệu bàn giao trên nhánh fix/p0-production-handoff. Chưa sửa mã ứng dụng, chưa chạy build/test, chưa deploy. SHA commit và PR xem lịch sử Git của tệp này.
- Bước tiếp: đọc cấu hình workflow, package.json và route/API thực tế; xác định helper tạo phản hồi 401 trước khi sửa, kiểm thử đúng hợp đồng. Không sửa smoke để che lỗi.
- Rollback: bỏ nhánh chưa merge hoặc revert commit tài liệu nếu đã merge; không tác động D1/R2 hay production.

## Quy ước phiên sau

Ghi thời điểm, mục tiêu, file, SHA/PR, lệnh và kết quả kiểm thử thực tế, blocker, bước tiếp theo và rollback. Không ghi bí mật hoặc dữ liệu khách hàng. Ưu tiên xây dựng trước, kiểm tra nhanh trong phát triển, nghiệm thu toàn diện trước phát hành.

## 04/12/2026 — 14:00, P0

- PR #33 draft, không xung đột tại head `054d172721ba644d717db34a21003d9d98c60226`; Quality checks và Local integration checks đều success theo truy vấn workflow pull_request của SHA này.
- Commit `c0ed56cc4bad3f84332c6fef5c2bf198ab947f66`: scripts/verify-commerce.mjs bổ sung kiểm tra không có s-maxage trên phản hồi API riêng tư. Chưa chạy test trên SHA mới; không coi CI cũ là nghiệm thu mới.
- Đã đọc CSS Liquid Glass hiện hữu; chưa chỉnh UI để tránh thay đổi thiếu kiểm chứng. Chưa xác định SHA production hoặc cấu hình deploy; giữ draft, không merge/deploy.
- Tiếp theo: xác minh CI head mới, đọc workflow deploy và đối chiếu SHA production; triển khai P2 trên nhánh riêng. Rollback bằng revert commit kiểm thử nếu cần; không tác động dữ liệu.

## 04/12/2026 — 18:00, P0/P2

- Đọc AGENTS.md, roadmap, CSS main và PR #33; head 84fe42c10d16392946b4bd2c57aa47a18abcff95, base d6c814cda54390ee262a8c0de7bb1990723a59d4, draft, mergeable.
- P2 nhánh feat/p2-keyboard-accessibility: commit 98bb8a9eeb4ac3d866326ad41f5357e3a836dfa0, app/globals.css, PR #34: vùng chạm 44px, token focus sáng/tối, forced-colors. Kiểm tra tĩnh vị trí CSS trước khi ghi; chưa chạy build/Chromium/CI mới.
- P0: đường dẫn .github/workflows/deploy.yml trả 404; chưa xác định tên workflow đúng hoặc SHA production; chưa chạy lại smoke. Không merge/deploy.
- Tiếp theo: tìm workflow thực tế, đối chiếu SHA production; kiểm tra CI P2 và ảnh Chromium 390/1440, sáng/tối, forced-colors. Rollback bằng revert commit CSS hoặc đóng PR chưa merge; không thay đổi D1/R2.

## 05/12/2026 — 05:55, P0

- PR #33 draft, head trước sửa 778f97a7c768f8493197861274a19cc38f496512. Đọc AGENTS.md và bàn giao.
- Commit a7aa1b81a9a8a0b854219fdf1320e71e7b166e3a: scripts/production-diagnostics.mjs từ chối public/s-maxage mâu thuẫn no-store, xử lý header rỗng/null.
- Kiểm thử trực tiếp hàm JavaScript trong môi trường thực thi: 8/8 đạt (no-store, private, public, s-maxage, chữ hoa/khoảng trắng, rỗng, null, private đơn lẻ). Chưa chạy bộ test repo hoặc CI mới.
- Chưa xác định SHA production, cấu hình deploy hoặc nguyên nhân gốc 404/401; bản vá chỉ tăng độ chặt chẽ chẩn đoán. Chưa phát triển P3 trong lượt này. Giữ draft, không merge/deploy.
- Tiếp theo: thêm test hồi quy vào bộ test repo, xác minh CI head mới, tìm workflow triển khai và SHA production; phát triển P3 độc lập. Rollback bằng revert commit bản vá; không tác động D1/R2.

## 05/12/2026 — 08:00, P0

- PR #33: bổ sung 7 ca hồi quy cache vào scripts/verify-production-diagnostics.mjs, commit 8efab6fb58f53d6c0efea9d44b3910145ca70bf9. Kiểm tra logic tương đương trong môi trường JS: 7/7; chưa chạy trực tiếp bộ test Node hoặc CI trên SHA mới.
- Đã đọc AGENTS.md, roadmap, bàn giao, smoke và package.json. Chưa xác định SHA production hoặc nguyên nhân gốc; chưa làm P3. Giữ draft, không merge/deploy.
- Tiếp theo: chạy node scripts/verify-production-diagnostics.mjs, xác minh CI đúng head, tìm workflow deploy và phát triển P3 độc lập. Rollback: revert commit test; không tác động dữ liệu.

## 06/12/2026 — 12:02, P0

- PR #33, nhánh fix/p0-production-handoff: sửa phân loại HTTP 304 không phải chuyển hướng tại scripts/production-diagnostics.mjs, commit 5b1e8e452bfaa08d96a66c9e4f3f7035390690a1; thêm hai ca hồi quy tại scripts/verify-production-diagnostics.mjs, commit 0ccdbeeffa7fa727170d046b97fb2c6040bfbeed.
- Node v22.16.0 chạy bản sao nội dung hai module trong thư mục tạm: 22/22 đạt. CI Quality và Local integration đạt trên head cũ 8b653d62a7d04e21cbdad33d3bcd492858ab3732; chưa nghiệm thu head mới.
- Bản vá chỉ cải thiện chẩn đoán, chưa giải quyết nguyên nhân 404/401 production. Chưa xác minh cấu hình deploy, review, backup/rollback production; chưa làm P3. Giữ PR draft, không merge/deploy.
- Tiếp theo: xác minh CI head mới, tìm workflow deploy thực tế và route 401/404; chọn việc P3 độc lập. Rollback: revert hai commit mã/test trên nhánh PR; không tác động D1/R2.

## 06/12/2026 — 18:01, P0

- PR #33, nhánh fix/p0-production-handoff, head trước sửa ce85f1b0592b614a24b37777ea64b91413c011c9. Sửa parser Cache-Control tại scripts/production-diagnostics.mjs (4c4a88521ee9f1310d8e50b6618f0c0648249035); thêm 6 ca hồi quy tại scripts/verify-production-diagnostics.mjs (d05b82adc379db6ca1640b41cdea5a16c833781f).
- Kiểm tra 6/6 ca bằng hàm JS tương đương trong môi trường thực thi; chưa chạy trực tiếp bộ Node 28 ca hoặc CI SHA mới. Không coi đây là nghiệm thu production.
- Cấu hình wrangler.jsonc tại nhánh trả 404; chưa xác định SHA production, nguyên nhân gốc 404/401, review, backup/rollback. Chưa làm P3. Giữ draft.
- Tiếp theo: chạy bộ Node, kiểm CI đúng head, tìm cấu hình deploy thực tế và phát triển P3 độc lập. Rollback: revert hai commit mã/test; không tác động D1/R2.


## 21/12/2026 — 12:04 (UTC+7), P0/P7

- **Mục tiêu:** làm bộ chẩn đoán production smoke chịu lỗi tốt hơn khi đầu vào HTTP hoặc cấu hình kỳ vọng sai; bổ sung hồi quy mà không che lỗi route, MIME, cache hay catalog.
- **Trạng thái trước:** main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; helper `diagnose()` gọi `expected.includes()` trực tiếp và không kiểm tra miền status hoặc kiểu các cờ chẩn đoán.
- **Trạng thái sau:** nhánh `fix/p0-diagnostics-input-contract-20261221`; commit cuối đã ghi `396f9a4015d62a0af022625cd3f170e9164d0660`. PR chưa tạo tại thời điểm ghi mục này.
- **Tệp thay đổi:**
  - `scripts/production-diagnostics.mjs`: trả về `INVALID_STATUS`, `INVALID_EXPECTATION`, `INVALID_DIAGNOSTIC_INPUT` khi đầu vào không đúng hợp đồng; giữ nguyên phân loại HTTP hợp lệ và logic Cache-Control.
  - `scripts/verify-production-diagnostics.mjs`: thêm 11 ca cho status ngoài miền, status dạng chuỗi, cấu hình rỗng/sai và cờ không phải boolean; tổng 39 assertion.
  - `docs/agent-handoff.md`: nối nhật ký phiên này, không xóa lịch sử trước.
- **Lý do:** tránh smoke dừng bằng exception khi cấu hình/giá trị đầu vào lỗi; giữ kết quả chẩn đoán có cấu trúc để người vận hành phân biệt lỗi dữ liệu đầu vào với lỗi dịch vụ.
- **Kiểm thử thực tế:** thực thi trực tiếp nội dung hai tệp đã fetch từ nhánh trong môi trường JavaScript cô lập; **39/39 assertion đạt**. Đây không thay thế lệnh Node trong repository, TypeScript, build, CI hay smoke production.
- **Chưa chạy:** `pnpm test`/lệnh Node của repo, TypeScript, lint, build, E2E, CI; chưa xác minh SHA production, backup/restore và rollback production.
- **Lỗi cụ thể trong lượt:** lần chạy harness đầu tiên dừng tại `ReferenceError: console is not defined` sau khi chạy bộ assertion; chạy lại với dòng thông báo console loại khỏi harness, kết quả 39/39 đạt. Không phải lỗi ứng dụng.
- **Blocker:** chưa có bằng chứng mới về nguyên nhân 404/401 production hoặc SHA đang chạy; không phát hành, merge hay deploy.
- **Khôi phục:** revert commit mã và test của nhánh này; không có thay đổi D1/R2 hoặc dữ liệu production.
- **Việc tiếp theo:** mở PR nháp, chạy CI trên đúng head; tiếp tục truy nguyên workflow/route production smoke độc lập. Chỉ merge khi CI bắt buộc đạt, không xung đột và đáp ứng gate; nghiệm thu toàn diện trước deploy production.

- **Bổ sung sau khi mở PR:** [PR #42](https://github.com/infiniti-money/website/pull/42), head `7915abf07d238f475c3ba0ac08fd933272fb0c67`, base main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; PR ở trạng thái Draft. GitHub hiện trả `mergeable: false`; chưa kết luận nguyên nhân và không tìm cách vượt bảo vệ nhánh.
- **CI:** truy vấn workflow pull_request trên head mới trả 0 workflow run. Chưa có workflow run được trả về tại thời điểm kiểm tra.


## 21/12/2026 — 12:27 (UTC+7), P0 — Đối chiếu smoke với mã nguồn và workflow

- **PR #32:** đã merge, merge commit `d6c814cda54390ee262a8c0de7bb1990723a59d4`.
- **Bằng chứng smoke thực tế:** workflow run [47157626371](https://github.com/infiniti-money/website/actions/runs/47157626371), job `smoke` thất bại. Log xác nhận runner checkout đúng merge commit PR #32 (`d6c814cda54390ee262a8c0de7bb1990723a59d4`) để chạy script, sau đó gọi host `https://infiniti-seller.supertulip11.chatgpt.site/`. Kết quả 4/17 đạt; 7 endpoint trả 404 (`/san-pham`, `/dich-vu`, `/lich-ky-thuat`, `/manifest.webmanifest`, `/service-worker.js`, `/api/catalog/page?page=1`, `/api/bookings`); 6 endpoint trả 401 nhưng thiếu chính sách cache (`/api/orders`, `/api/admin/report`, `/api/admin/orders/page`, `/api/admin/bookings/page`, `/api/admin/products/page`, `/api/admin/customers/page`).
- **Đối chiếu mã main hiện tại:** GitHub tree xác nhận main tại `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Các trang `app/san-pham/page.tsx`, `app/dich-vu/page.tsx`, `app/lich-ky-thuat/page.tsx` đều tồn tại; `public/manifest.webmanifest`, `public/service-worker.js` đều tồn tại; API dùng catch-all `app/api/[...path]/route.ts`.
- **Đối chiếu 401:** `app/api/[...path]/route.ts` bọc GET/POST/PATCH qua `privateAwareHandler`; các path `admin`, `orders`, `bookings`, `checkout` được đặt `Cache-Control: private, no-store` và `Vary: Cookie, Authorization`. Vì vậy 401 thiếu cache trong log cũ không phù hợp với phản hồi đi qua wrapper hiện tại. Đây là dấu hiệu request có thể không tới đúng Worker/app đang được đối chiếu; chưa đủ bằng chứng kết luận tầng gây lỗi.
- **Đối chiếu deploy:** tree main có `.github/workflows/integration.yml`, `.github/workflows/production-smoke.yml`, `.github/workflows/quality.yml`; không thấy workflow deploy production trong danh sách workflow hiện có. `.openai/hosting.json` chỉ chứa binding D1/R2 và mã project, không xác định SHA đang chạy hoặc nhánh deploy. Không có quyền truy cập project hosting trong phiên này để xác minh release/commit thực tế.
- **Kết luận có giới hạn:** log chứng minh script smoke commit PR #32 đã gọi host nêu trên và quan sát các status; không chứng minh host đang chạy SHA PR #32. Giả thuyết ưu tiên cần kiểm tra là host/hosting deployment chưa phục vụ artifact tương ứng với main, hoặc request bị chặn/định tuyến trước catch-all Worker. Không sửa route nguồn chỉ để làm xanh smoke khi chưa xác minh runtime.
- **Chưa làm:** không chạy lại request production trong lượt này; không có SHA production, log nền tảng hosting, lịch sử deploy hoặc cấu hình routing để phân biệt hai giả thuyết. Không đổi D1/R2, không deploy.
- **Khôi phục:** chỉ bổ sung tài liệu; không có thay đổi runtime. Nếu cần bỏ ghi chú, revert commit tài liệu mới trên nhánh PR #42.
- **Tiếp theo:** xác minh quyền truy cập project hosting được khai báo trong `.openai/hosting.json`; lấy deployed revision/branch và deployment events; đối chiếu route mapping, build output và runtime logs. Sau khi xác định request có vào Worker hay không mới sửa đúng tầng. Giữ smoke read-only và gate production.


## 21/12/2026 — 12:59 (UTC+7), P0 — Đối chiếu production với route trong main

- Main SHA đã xác minh: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Host kiểm tra: `https://infiniti-seller.supertulip11.chatgpt.site`.
- Kiểm tra GET không xác thực, không gửi dữ liệu:
  - `/api/orders`: 401.
  - `/api/bookings`: 404.
  - `/api/admin/report?days=0`: 401.
  - `/api/admin/orders/page?page=1`, `/api/admin/bookings/page?page=1`, `/api/admin/products/page?page=1`, `/api/admin/customers/page?page=1`: 401.
  - `/api/catalog/page?page=1`: 404; `/service-worker.js`: 404.
  - Trang chủ, danh sách bài viết, robots.txt và sitemap có phản hồi nội dung. Một số route trang chi tiết bị proxy trả bot_blocked nên chưa kết luận.
- Đối chiếu main:
  - `app/api/[...path]/route.ts` có GET `catalog/page` và `bookings`; wrapper `privateAwareHandler` đặt `private, no-store` cho bookings.
  - `public/service-worker.js` tồn tại.
  - `scripts/verify-local-integration.sh` yêu cầu GET `/api/bookings` chưa đăng nhập trả 401.
- Kết luận: bằng chứng xác nhận host hiện tại không phục vụ đầy đủ một số route/tài nguyên có trong main. Dấu hiệu phù hợp với artifact/runtime cũ hoặc định tuyến hosting thiếu route; chưa có deployed SHA, deployment event hoặc runtime log nên chưa thể phân biệt hai khả năng và không gán SHA giả định.
- Truy cập quản trị hosting: `.openai/hosting.json` chỉ có project id `appgprj_6ae1ed8dd04081919346974aa17bd904`; connector ProductOS không liệt kê project trong phạm vi được cấp, Browser extension báo thiếu originating browser context. Chưa có quyền đọc deployment record/runtime logs.
- Bổ sung `safeResponseHeaders()` chỉ thu `content-type`, `cache-control`, `server`, `cf-ray` (giới hạn 256 ký tự); không đọc cookie, authorization hoặc set-cookie. Smoke log từng route kèm metadata này để lần kiểm tra sau phân biệt lỗi route, MIME và cache.
- Commit lượt này: `f70a0d39fe5c477bc6d9c596362f5edf2d17f5d2`, `34f651d4e417d7c1d9c80b41973576ec4ba2ae2f`, `a26007a9e7da89adeb7caf0b9e13cf277547270b`.
- Chưa chạy CI mới sau ba commit. Không đăng nhập production, không gọi thao tác ghi, không thay đổi D1/R2.
- Rollback: revert ba commit diagnostics/test/smoke trên nhánh PR #42; không tác động dữ liệu.
- Việc tiếp theo: xác minh CI đúng head; cần project access hoặc phiên trình duyệt đã kết nối để lấy deployed SHA, deployment events và runtime routing. Không merge khi chưa biết cập nhật main có kích hoạt production hay không.


## 21/12/2026 — 12:58 (UTC+7), P0 — Đọc log gốc production smoke

- Nhánh: `fix/p0-diagnostics-input-contract-20261221`; PR #42; SHA nền PR theo GitHub trước lượt cập nhật: `477e7810755291660a30b6ed153592a92e7bf2b2`.
- Đọc trực tiếp job log của workflow run `47157626371`, job `144435902007`, bước `Check production without credentials`.
- Bằng chứng chính xác: runner checkout SHA `d6c814cda54390ee262a8c0de7bb1990723a59d4` (merge PR #32), sau đó chạy `node scripts/smoke-production.mjs https://infiniti-seller.supertulip11.chatgpt.site/`.
- Kết quả ghi trong log: 4/17 đạt; 7 route 404 gồm `/san-pham`, `/dich-vu`, `/lich-ky-thuat`, `/manifest.webmanifest`, `/service-worker.js`, `/api/catalog/page?page=1`, `/api/bookings`; 6 route riêng tư trả 401 và bị phân loại `CACHE_POLICY` do thiếu hợp đồng `private, no-store` (các dòng API gồm `/api/orders`, `/api/admin/report`, `/api/admin/orders/page`, `/api/admin/bookings/page`, `/api/admin/products/page`, `/api/admin/customers/page`; route thứ bảy là `/api/bookings` nhưng trả 404 và được phân loại `ROUTE_NOT_FOUND`).
- Phân biệt quan trọng: SHA checkout của workflow là SHA mã chạy smoke, không phải bằng chứng SHA hiện đang được host phục vụ. Log cũng ghi rõ kết quả HTTP read-only không chứng minh deployed SHA, backup hoặc truy cập xác thực.
- Không thể từ log này xác định duy nhất lỗi nằm ở hosting artifact, route mapping, reverse proxy hay request chưa tới Worker. Main có catch-all API và wrapper cache riêng tư; 401 thiếu cache là dấu hiệu cần truy nguyên runtime/route thực tế, không phải căn cứ sửa hợp đồng nguồn theo phỏng đoán.
- Công cụ hosting hiện có không trả về project được cấp quyền cho website; do đó chưa đọc được deployment events, deployed revision hoặc runtime logs. Không có thao tác deploy, D1/R2 hay dữ liệu production.
- Kiểm thử trong lượt: chỉ đọc log GitHub Actions lịch sử; không chạy lại smoke production.
- Rollback: chỉ thêm tài liệu trên nhánh PR #42; revert commit tài liệu nếu cần, không ảnh hưởng runtime.
- Việc tiếp theo: lấy quyền đọc đúng hosting project/Cloudflare Pages tương ứng (không thay đổi quyền từ agent); đối chiếu deployed SHA, deployment event, build artifact và route mapping; chỉ sau đó sửa đúng tầng và chạy smoke read-only lại.


## 21/12/2026 — 12:59 (UTC+7), P0 — Smoke production có header thật và định vị lỗi

- Production smoke run mới trên PR #42: [run 50739757125](https://github.com/infiniti-money/website/actions/runs/50739757125), job `156571973268`, head `c188e2dbc48679da695450e976299dbbb6496096`. Đây là GET chỉ đọc, không xác thực và không theo redirect.
- Kết quả **4/17 đạt**, 13 lỗi:
  - 404: `/san-pham`, `/dich-vu`, `/lich-ky-thuat`, `/manifest.webmanifest`, `/service-worker.js`, `/api/catalog/page?page=1`, `/api/bookings`.
  - 401 nhưng `Cache-Control` rỗng: `/api/orders`, `/api/admin/report`, `/api/admin/orders/page`, `/api/admin/bookings/page`, `/api/admin/products/page`, `/api/admin/customers/page`.
  - 200: `/`, `/bai-viet`, `/robots.txt`, `/sitemap.xml`.
- Metadata lỗi: tất cả response lỗi đều có `server: cloudflare`; mỗi request có `cf-ray` riêng trong log job. Các 404 trang trả `text/html`; API 404 trả `application/json`; 401 trả `application/json` nhưng không có cache policy.
- Đối chiếu source main: các route trang `san-pham`, `dich-vu`, `lich-ky-thuat` tồn tại; API catch-all có `catalog/page`, `bookings`; wrapper private-aware đặt `private, no-store`; `public/manifest.webmanifest` và `public/service-worker.js` đều tồn tại.
- Nhận định mạnh hơn: production runtime/edge đang phục vụ route manifest hoặc artifact không tương thích với main, hoặc lớp edge đang loại bỏ header riêng tư. Cả route 404 lẫn 401 thiếu cache đều không phù hợp hợp đồng source. Chưa có deployed SHA nên chưa thể xác định chính xác commit hoặc phân biệt origin artifact với edge rewrite.
- Cloudflare dashboard automation run `1c106497-6bf8-43cf-b776-188aefc2d720` trả `auth_required`: phiên đăng nhập dashboard hết hạn; không đọc được deployment records/runtime routing. Không có hành động ghi nào.
- Bằng chứng smoke được lưu ở artifact `production-smoke` của run 50739757125 (retention 7 ngày); log có status, content-type, cache-control, server và CF-Ray cho từng route.
- Trạng thái: PR #42 giữ Draft; production smoke thất bại đúng như hợp đồng và tiếp tục chặn phát hành. Không sửa smoke để bỏ qua lỗi; không merge/deploy.
- Việc tiếp theo: cần phiên Cloudflare dashboard đăng nhập lại để đọc deployment SHA/events và xác minh origin/edge route. Sau khi có SHA, so sánh với main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; kiểm tra host routing và cache rewrite. Rollback vẫn là revert diagnostics/smoke trên nhánh PR #42, không tác động dữ liệu.


## 21/12/2026 — 12:59 (UTC+7), P0 — Phân biệt private Site với sai lệch deployment

- Đọc lại `README.md`: dự án ghi rõ Site hiện được xuất bản riêng tư; webhook thanh toán bên ngoài không gọi được endpoint riêng tư cho đến khi có domain/truy cập công khai phù hợp.
- Vì vậy smoke không xác thực 4/17 không đủ để kết luận mọi 404/401 là artifact cũ. Nó chứng minh host hiện không đáp ứng hợp đồng truy cập công khai mà smoke đang kỳ vọng; cần xác minh cấu hình privacy/access của Site và chạy smoke trong đúng ngữ cảnh truy cập trước khi gán lỗi cho deployment.
- Dù vậy, sai khác vẫn đáng điều tra: root và `/bai-viet` trả 200; `/san-pham`, `/dich-vu`, `/lich-ky-thuat`, manifest, service worker, catalog API và bookings API trả 404; 6 API riêng tư trả 401 nhưng header `Cache-Control` rỗng. Source main có đủ route/tệp và local integration kiểm tra 401 + no-store.
- `.openai/hosting.json` xác nhận project id `appgprj_6ae1ed8dd04081919346974aa17bd904`, D1 binding `DB`, R2 binding `BUCKET`; không có deployed SHA trong tệp này.
- ProductOS không liệt kê project trong phạm vi được cấp. Cloudflare dashboard không có phiên đăng nhập; đây chưa phải bằng chứng Cloudflare là nền tảng deploy của Site.
- Đã khởi tạo quy trình kết nối phiên ChatGPT để đọc đúng project Sites và lịch sử triển khai; cần người dùng hoàn tất đăng nhập và lưu phiên trong thẻ hiển thị. Chưa truy cập dashboard hoặc thay đổi gì.
- Kết luận hiện tại: **chưa xác định nguyên nhân gốc**. Hai giả thuyết còn mở: quyền riêng tư/route policy của Site và deployed artifact/edge routing lệch so với main. Không sửa route hay đổi quyền trước khi có deployed SHA và cấu hình privacy.


## 21/12/2026 — 12:59 (UTC+7), P0/P7 — Xác minh CI và smoke lặp lại

- PR #42 head `b22ecf74699054ee37a2145a9c8ad72fc746f8b8`.
- Quality checks [run 50740215930](https://github.com/infiniti-money/website/actions/runs/50740215930): success — TypeScript, các test liên quan và build.
- Local integration checks [run 50740215917](https://github.com/infiniti-money/website/actions/runs/50740215917): success — build, HTTP commerce, D1/R2 local, SEO và Chromium.
- Production smoke [run 50740215925](https://github.com/infiniti-money/website/actions/runs/50740215925): failure theo hợp đồng **4/17 đạt**; lặp lại cùng 7 route 404 và 6 API 401 thiếu Cache-Control. Không nới tiêu chí và không coi smoke thất bại là lỗi của bộ test.
- Kết luận chưa đổi: README ghi Site xuất bản riêng tư; chưa đọc được project Sites/privacy config hoặc deployed SHA. Cần phiên ChatGPT đã kết nối để xác minh quyền truy cập và deployment history.
- Không merge/deploy, không thay đổi D1/R2 hoặc dữ liệu production. Rollback: revert các commit diagnostics/smoke/workflow của PR #42; không tác động dữ liệu.
