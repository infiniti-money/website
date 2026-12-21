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

## 21/12/2026 — 18:04 (UTC+7), P2/P7 — Tôn trọng tùy chọn giảm chuyển động toàn cục

- **Mục tiêu:** cải thiện accessibility cho người dùng bật tùy chọn giảm chuyển động của hệ điều hành; không thay đổi luồng nghiệp vụ hoặc cấu hình triển khai.
- **Trạng thái trước:** main tại SHA 10c86b256e2f28ad98be77a15981dc419a3b0ff9; CSS đã có một số quy tắc giảm chuyển động cục bộ cho từng thành phần nhưng chưa có quy tắc bao phủ toàn bộ giao diện.
- **Nhánh:** feat/p2-reduced-motion-accessibility-20261221; thay đổi mã được ghi sau SHA nền nêu trên.
- **Tệp:** app/globals.css.
- **Thay đổi:** thêm @media (prefers-reduced-motion: reduce) áp dụng cho phần tử, pseudo-element, animation, transition và cuộn; rút thời lượng hiệu ứng xuống mức gần như tức thời, giới hạn animation lặp và tắt cuộn mượt.
- **Lý do:** tránh trường hợp thành phần mới được thêm sau này vô tình bỏ qua tùy chọn giảm chuyển động; giữ nguyên chuyển động mặc định khi người dùng không bật tùy chọn này.
- **Kiểm thử:** chưa chạy build, lint, Chromium/WebKit hoặc kiểm thử accessibility tự động trong lượt ghi mã này. Chờ CI của PR để xác minh CSS tích hợp.
- **Chưa làm:** chưa nghiệm thu ảnh trên thiết bị thật; không sửa P0 production smoke, Checkout PR #39, D1/R2 hoặc dữ liệu production trong nhánh này.
- **Rollback:** revert commit CSS trên nhánh này hoặc đóng PR chưa merge; không cần migration hay khôi phục dữ liệu.
- **Tiếp theo:** chạy Quality/Local integration trên head mới; kiểm tra prefers-reduced-motion trong Chromium 390/1440px, sáng/tối và xác minh không ảnh hưởng menu, dialog, carousel hoặc trạng thái tải.


## 21/12/2026 — 20:01 (UTC+7), P2/P7 — Loại bỏ độ trễ animation khi giảm chuyển động

- **Mục tiêu:** hoàn thiện hỗ trợ `prefers-reduced-motion`, tránh animation vẫn chờ thời gian `animation-delay` dù thời lượng đã được rút ngắn.
- **Trạng thái trước:** PR #46 có quy tắc giảm `animation-duration`, `animation-iteration-count`, `transition-duration`, `transition-delay` và cuộn mượt; chưa đặt lại `animation-delay`.
- **Nhánh:** `feat/p2-reduced-motion-accessibility-20261221`; SHA nền của lượt: `0e5c0d794133cf505d3f097f05be1ed2fd1c988d` là commit vừa bổ sung CSS; nhánh kế thừa PR #46 từ `306304cb89d0065e2ef6eb6fc95343f4db7b915a`.
- **Tệp:** `app/globals.css`, `docs/agent-handoff.md`.
- **Thay đổi:** đặt `animation-delay: 0ms !important` trong media query giảm chuyển động để animation không bị trì hoãn ngoài ý muốn.
- **Kiểm thử:** chưa chạy trình duyệt, build, lint hoặc kiểm thử tự động; cần CI và kiểm tra Chromium/WebKit sau cập nhật.
- **Chưa làm:** chưa kiểm chứng menu, dialog, carousel, skeleton và chuyển trang trên thiết bị thật; không sửa P0/P1 trong lượt này.
- **Lỗi cụ thể:** chưa ghi nhận lỗi runtime mới; rủi ro được xử lý là độ trễ animation còn hiệu lực trong chế độ giảm chuyển động.
- **Rollback:** revert commit CSS mới trên nhánh PR #46 hoặc đóng PR nếu chưa merge; không cần migration/khôi phục dữ liệu.
- **Tiếp theo:** chạy Quality/Local integration trên head mới, kiểm tra prefers-reduced-motion ở 390/1440px, sáng/tối; tiếp tục P0 production smoke và Checkout PR #39.
