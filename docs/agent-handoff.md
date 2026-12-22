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


## 22/12/2026 — 07:04 (UTC+7), P0/P1/P3/P5/P7

- Baseline main theo PR #58: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Nhánh: `feat/p3-admin-error-and-p5-calendar-vi-20261222`. SHA mã trước bàn giao: `8fb38dce87f61e64541a38e9f4aafe03ac6bb796`. PR #58: https://github.com/infiniti-money/website/pull/58.
- P0 — đã đọc log đầy đủ job smoke #50740539709 (job 156574451895). Kết quả 4/17:
  - 404: `/san-pham`, `/dich-vu`, `/lich-ky-thuat`, `/manifest.webmanifest`, `/service-worker.js`, `/api/catalog/page?page=1`, `/api/bookings`.
  - 401 thiếu `Cache-Control`: `/api/orders`, `/api/admin/report`, `/api/admin/orders/page`, `/api/admin/bookings/page`, `/api/admin/products/page`, `/api/admin/customers/page`.
  - Workflow smoke checkout SHA `e76c67152afb69561131cd27bbcb209cd195b725`, là SHA của workflow run/merge PR #42 được dùng để chạy smoke; script ghi rõ không chứng minh deployed SHA. Không coi đây là deployed SHA.
  - Đối chiếu main: các page route tương ứng tồn tại; `public/manifest.webmanifest` và `public/service-worker.js` cũng tồn tại; catch-all API có route `catalog/page` và `bookings`; `privateAwareHandler` đặt `Cache-Control: private, no-store` cho admin/orders/bookings/checkout. Điều này cho thấy origin đang phục vụ build/runtime không đồng bộ với mã main hoặc trỏ sai ứng dụng; chưa kết luận nguyên nhân duy nhất.
  - GitHub Deployments API trả lỗi 400 “GitHub Fetch URL is not an allowed public GitHub repository or search endpoint” qua công cụ được cấp. Chưa truy cập được dashboard hosting/provider, vì vậy deployed SHA và deployment event vẫn chưa xác minh. Không suy diễn từ smoke script SHA.
  - [Log smoke](https://github.com/infiniti-money/website/actions/runs/50740539709).
- P1 — PR #39 vẫn mở, head `8b3a1371a2dc8c38aa516fbebaef0282923ae517`; Quality #294 và Local Integration #232 đều success trên head này theo PR body. Chưa merge.
- P3 — sửa `app/admin/page.tsx`: chỉ bắt `HttpError` 401/403 để hiển thị “Không có quyền quản trị”; lỗi D1/seedCatalog hoặc lỗi hệ thống khác được ném lên error boundary, tránh che lỗi vận hành thành lỗi phân quyền.
- P5 — sửa `lib/booking-calendar.mjs`: Việt hóa tên/mô tả ICS, khai báo múi giờ `Asia/Ho_Chi_Minh`, trạng thái confirmed, từ chối booking null hoặc thời gian tạo tệp không hợp lệ. Sửa `scripts/verify-booking-calendar.mjs` bổ sung hồi quy cho nội dung, timezone và dữ liệu không hợp lệ.
- Commit mã:
  - `6c8c57b93ad8347b1c645bc33e4b1e9c02e986e6` — `app/admin/page.tsx`.
  - `495016953b16a7481af32ca4ca5870c0a44d4aef` — `lib/booking-calendar.mjs`.
  - `8fb38dce87f61e64541a38e9f4aafe03ac6bb796` — `scripts/verify-booking-calendar.mjs`.
- Kiểm thử: chưa chạy Node, TypeScript, lint, build hoặc browser trên head mới; chờ Quality/Local Integration. PR #57 CI success trên SHA `62b8dcba81edee54bd7f19360c62f2b34cb40e9c`: [Quality #353](https://github.com/infiniti-money/website/actions/runs/50921049577), [Local Integration #291](https://github.com/infiniti-money/website/actions/runs/50921049661). Không dùng kết quả đó thay cho test PR #58.
- Trạng thái sau: PR #58 draft, chưa merge/release/deploy; không thay đổi D1/R2, secrets, thanh toán hay dữ liệu production.
- Rollback: revert ba commit mã/test trên nhánh PR #58 hoặc đóng PR trước merge; không cần migration dữ liệu.
- Tiếp theo: xác minh hosting project/domain/deployment events từ dashboard/provider được cấp quyền để lấy deployed SHA; đối chiếu SHA đó với main/PR #32 và runtime. Giữ P0 blocker nếu chưa có quyền đọc. Tiếp tục Checkout #39 và dashboard/Infiniti Care độc lập; chỉ merge khi CI/review đúng head đạt, không xung đột và không kích hoạt deploy production trước nghiệm thu.


### Bổ sung kiểm thử P5 — 22/12/2026 (UTC+7)

- Sau khi tạo PR #58, chạy Node.js v22.16.0 trong thư mục tạm với bản sao nội dung đã đối chiếu từ `lib/booking-calendar.mjs` và `scripts/verify-booking-calendar.mjs` của patch.
- Lệnh: `node /tmp/website-p5-check/scripts/verify-booking-calendar.mjs`.
- Kết quả: `Service calendar export checks passed`. Đã kiểm tra thời gian UTC quy đổi từ GMT+7, X-WR-TIMEZONE, nội dung tiếng Việt, trạng thái/định dạng ICS, booking không hợp lệ và ID chống chèn dòng.
- Đây là kiểm thử Node trên bản sao patch trong thư mục tạm; chưa phải chạy trực tiếp trong checkout repo và không thay thế CI. TypeScript, lint, build và browser vẫn chưa chạy trên PR #58.
- CI trên SHA PR #58 chưa có workflow run được trả về. Giữ PR draft, chưa merge/deploy.
