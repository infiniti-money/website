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


## 21/12/2026 — P0/P2/P3/P4/P6/P7/P8

- Baseline main đã đối chiếu qua GitHub API: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Danh sách `.github/workflows` chỉ có `integration.yml`, `production-smoke.yml`, `quality.yml`; không có workflow deploy. API deployments của repo trả danh sách rỗng. Vì vậy hiện không có bằng chứng GitHub deployment gắn URL production với commit main.
- Production origin đang kiểm tra là `https://infiniti-seller.supertulip11.chatgpt.site/`; truy cập GET hiện tại xác nhận trang chủ trả nội dung Infiniti Seller, `/api/catalog/page?page=1` và `/service-worker.js` trả 404. Một số URL khác bị công cụ fetch chặn bot nên không suy diễn status.
- Nhận định P0: có dấu hiệu URL production không được triển khai trực tiếp từ repo GitHub này hoặc không có build metadata/route đồng bộ. Đây là kết luận về thiếu liên kết triển khai có thể kiểm chứng, chưa phải bằng chứng cuối cùng về nền tảng host hay source bundle đang chạy. Không được tuyên bố deployed SHA đã xác minh.
- P0 đã viết mã trên nhánh `fix/p0-deployment-fingerprint-20261221`: thêm `GET /api/deployment`, chỉ công bố commit SHA đã validate từ các biến `CF_PAGES_COMMIT_SHA`, `VERCEL_GIT_COMMIT_SHA`, `GITHUB_SHA`, `SOURCE_VERSION`, `COMMIT_SHA`; tuyệt đối không serialize env. Thêm test hợp đồng, mở rộng smoke đối chiếu SHA với `GITHUB_SHA` và yêu cầu no-store. Nếu host không truyền biến SHA, endpoint trả `available:false` và smoke fail có chủ đích.
- P2: Local Integration #233, run `50836367260`, kết luận success; bước isolated integration tests và upload ảnh Chromium đều hoàn tất. Artifact ảnh: `17453526196`. Chưa có xác nhận browser WebKit/Safari hay kiểm thử VoiceOver thực tế.
- P3: main đã có API báo cáo tổng hợp không giới hạn 200 dòng, phân trang đơn hàng/lịch/sản phẩm/khách hàng và bộ fixture 253 dòng. Cần bổ sung xác nhận luồng UI trên browser và kiểm tra dữ liệu staging có kiểm soát; không đọc dữ liệu production.
- P4/P8: các bài kiểm thử hiện hành chỉ chạy SQLite/Miniflare fixture cục bộ, bao gồm query plan, D1 index rollback và SQLite backup/restore. Chưa có credential hoặc binding được xác minh cho D1/R2 staging; không tự tạo tài nguyên có thể tính phí, không chạy migration/restore production.
- P6/P7: Quality/Integration có test security contract và Chromium 390/1440; chưa có Lighthouse production report hoặc WebKit result. Cần bổ sung job độc lập, không dùng kết quả Chromium thay WebKit.
- Không merge, deploy, release hoặc thay đổi dữ liệu production. Rollback P0: revert các commit của PR fingerprint; endpoint chỉ đọc biến môi trường và không ghi dữ liệu. Các bước staging phải có binding riêng, snapshot fixture và xác nhận khôi phục trước khi mở rộng.

## 22/12/2026 — 06:08 (UTC+7), P0 — Giảm bề mặt phản chiếu endpoint deployment

- Trạng thái trước: PR #48 đang mở; endpoint fingerprint trả thêm hostname lấy từ URL request và timestamp. Các giá trị này không cần thiết để xác minh SHA và hostname có thể chịu ảnh hưởng từ Host header của request.
- Nhánh: `fix/p0-deployment-fingerprint-20261221`; SHA thay đổi cuối lượt: `af5c47f50c3625381eee187c0750aaed914d725a`.
- Thay đổi mã:
  - `lib/deployment-fingerprint-response.mjs`: tạo phản hồi JSON chỉ từ fingerprint đã kiểm tra; đặt `Cache-Control: no-store` và `X-Content-Type-Options: nosniff`.
  - `app/api/deployment/route.ts`: bỏ phản chiếu hostname và observedAt; endpoint chỉ trả `commitSha`, `provider`, `available`.
  - `scripts/verify-deployment-fingerprint-response.mjs`: kiểm tra status, content type, cache/security headers và schema tối thiểu của body.
  - `.github/workflows/quality.yml`: nối kiểm thử phản hồi vào Quality.
- Commit:
  - Helper: [78466fbd6929fb693f8331e80e1a4ba3094e69a6](https://github.com/infiniti-money/website/commit/78466fbd6929fb693f8331e80e1a4ba3094e69a6)
  - Test: [34d8f6e1c9bc0902901a23c729062f8027c7ae95](https://github.com/infiniti-money/website/commit/34d8f6e1c9bc0902901a23c729062f8027c7ae95)
  - Route: [1aa13ece354fdd2999e913cd77f96e4cb452dcf5](https://github.com/infiniti-money/website/commit/1aa13ece354fdd2999e913cd77f96e4cb452dcf5)
  - CI wiring và head hiện tại: [af5c47f50c3625381eee187c0750aaed914d725a](https://github.com/infiniti-money/website/commit/af5c47f50c3625381eee187c0750aaed914d725a)
- Kiểm thử: đã rà soát nội dung patch và luồng gọi. Chưa chạy Node/TypeScript/build/CI trên head mới trong lượt này; không tuyên bố kiểm thử đạt.
- Chưa làm: chưa xác minh deployed SHA thực tế, chưa chạy production smoke, chưa merge/deploy/release; không thay đổi D1/R2 hoặc secrets. CI mới cần chạy trên head PR #48.
- Khôi phục: revert commit CI, route, test và helper theo thứ tự ngược trên nhánh PR; không cần phục hồi dữ liệu.
- Tiếp theo: lấy log Quality/Local Integration cho đúng head `af5c47f50c3625381eee187c0750aaed914d725a`, sửa lỗi cụ thể; tiếp tục đối chiếu route/API production và xác minh deployed SHA trước mọi phát hành.

### Bổ sung bằng chứng CI — 22/12/2026, 06:12 (UTC+7)

- So sánh nhánh với main: `ahead 14, behind 0`; main nền `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Chưa merge.
- Sau khi tra cứu theo sự kiện pull_request, CI đã được tạo trên commit bàn giao `e816dda97a65d3d0c9b42864418a104fddd29a5f`:
  - [Local integration #262](https://github.com/infiniti-money/website/actions/runs/50842396267): đang chạy; job HTTP commerce/D1/R2/SEO ở trạng thái in_progress.
  - [Quality checks #324](https://github.com/infiniti-money/website/actions/runs/50842396316): queued.
- Đây mới là trạng thái khởi chạy, chưa có kết luận pass/fail. Không merge hoặc deploy trong khi CI chưa hoàn tất và P0 production smoke/deployed SHA còn chưa được xác minh.
