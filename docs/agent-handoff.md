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

## 11/12/2026 — P6

- Main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; PR #35/#36 mở; #36 có Quality và Local integration success trên head `0ef3e13a616b8b7498295343f4367121717efe40`. Không sửa tệp nghiệp vụ P3 đang mở.
- P6 nhánh `fix/p6-offline-cache-failure-20261211`, [PR #37](https://github.com/infiniti-money/website/pull/37), commit mã/test `286b82c4e4e481bd6f3397adb4c2569909a215ff`: public/service-worker.js xử lý Cache Storage reject, scripts/verify-pwa.mjs thêm 4 assertion. Chạy trực tiếp nội dung worker từ commit với mock URL/Response/fetch/cache: 4/4 đạt; chưa chạy Node suite đầy đủ, chưa thấy CI cho commit mã tại thời điểm ghi. SHA bàn giao xem lịch sử Git.
- Đã xác định cấu hình Vite, .openai/hosting.json và workflow production-smoke chỉ đọc. Chưa xác minh SHA production, smoke mới, review/branch protection và backup/rollback. Chưa merge/deploy. Không có issue mở theo truy vấn.
- Tiếp theo: kiểm CI head cuối PR #37, chạy bộ PWA Node/Chromium; xác minh gate PR #36, phối hợp bàn giao tránh xung đột tệp docs; điều tra SHA production. Rollback: revert commit mã/test hoặc đóng PR draft; không tác động D1/R2.

## 11/12/2026 — 17:00, P6

- PR #37, nhánh `fix/p6-offline-cache-failure-20261211`: commit `980455f739427ea6a5d48ec4e6d1bb51b4fdf419` sửa public/service-worker.js để lỗi liệt kê/xóa cache không chặn clients.claim; chỉ xóa cache cũ thuộc prefix. Commit `c081722ad5f284c545696f5506fa907437ccc574` bổ sung hồi quy scripts/verify-pwa.mjs.
- Thực thi trực tiếp mã worker đã sửa với mock: 2 tình huống activate đạt, kiểm tra tiếp tục xóa cache sau lỗi và giữ cache hiện tại/cache ngoài phạm vi. Chưa chạy toàn bộ Node suite. Hai CI success trên head cũ 292b5f14105de043a9132310133a4a9cd581e0a5 không áp dụng cho head mới.
- Đã đọc AGENTS, roadmap, bàn giao, PR mở và cấu hình Vite/Sites. Chọn P6 độc lập, tránh PR P3. Chưa xác minh issue mới, SHA production, review, backup/rollback hoặc smoke mới; giữ draft.
- Tiếp theo: kiểm CI head cuối, chạy Node/Chromium, xác minh gate production. Rollback: revert hai commit mã/test trên nhánh PR, không tác động D1/R2.

## 12/12/2026 — 19:00, P6/P7

- PR #37, nhánh `fix/p6-offline-cache-failure-20261211`, base `10c86b256e2f28ad98be77a15981dc419a3b0ff9`, head trước sửa `7bf670ad4c78e3cf4c6a6e486d51de60fd794437`, draft, không xung đột. Không có issue mở theo truy vấn.
- Commit `8c1b1876cd73bbab2abf35a37d24a80e822cbfdf` thêm sáu tình huống install; `7bf670ad4c78e3cf4c6a6e486d51de60fd794437` thêm test:pwa. Quality #168 và Local integration #106 success trên head trước sửa. Workflow Quality đã gọi script PWA trực tiếp; chưa đọc log từng ca.
- Commit `a9b2eea8cc0649021edda089fdd3687c8b81b841`: `.github/workflows/quality.yml` dùng `pnpm test:pwa` và tách bước backup để truy vết riêng, không bỏ kiểm thử. Chưa xác minh CI mới hoặc chạy Node trực tiếp. SHA bàn giao xem lịch sử Git.
- Đã đọc AGENTS, roadmap, worker, manifest, package, ba workflow và cấu hình hosting. Phân nhiệm logic PWA/QA/CI; chưa hoàn tất các vai trò còn lại. Chưa xác minh lịch chung, SHA production, smoke mới, review, backup/rollback production; giữ draft, không merge/deploy.
- Tiếp theo: kiểm CI đúng head cuối và log PWA, xác minh gate production; chuyển P3 độc lập nếu bị chặn. Rollback: revert commit CI và bàn giao trên nhánh PR, không tác động D1/R2.
