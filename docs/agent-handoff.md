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


## 15/12/2026 — 08:02 (giờ Việt Nam), P2/P7
- Đọc AGENTS.md, roadmap, bàn giao PR #39, danh sách PR mở #35–39 và CSS main. Chọn P2 độc lập để tránh trùng checkout/quản trị/PWA.
- Nhánh fix/p2-glass-accessibility, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, commit be2ceb88a1a1567aec95b83600adb6d72e139a45: app/globals.css bổ sung nền đặc khi giảm trong suốt, tương phản cao, giảm chuyển động ảnh sản phẩm và focus-within tìm kiếm. PR #40 https://github.com/infiniti-money/website/pull/40 (nháp).
- Chưa chạy Chromium, build, E2E hoặc CI head mới; wrangler.jsonc trả HTTP 404, chưa xác minh cấu hình triển khai, smoke, backup hoặc rollback production. PR #39 vẫn mở, head 4a7f056b6e2e28a3722d838cb4c0569a65c6a126. CI PR #39 tại thời điểm đọc: [{"name":"Quality checks","status":"completed","conclusion":"success"},{"name":"Local integration checks","status":"completed","conclusion":"success"}]. Chưa merge/deploy.
- Tiếp theo: kiểm Chromium 390/1440 sáng/tối, reduced transparency/motion và forced colors; kiểm CI đúng SHA, tiếp tục P3/P0 độc lập. Khôi phục bằng revert commit CSS hoặc đóng PR chưa merge; không tác động D1/R2. https://github.com/infiniti-money/website/actions

## 15/12/2026 — 11:00 (giờ Việt Nam), P2/P3
- PR #40, nhánh fix/p2-glass-accessibility, head trước sửa 8384a208d6ef34f579df936f3e25d6d904851cde; base main theo PR 10c86b256e2f28ad98be77a15981dc419a3b0ff9. Commit 890b10b793e5bc9386f51db80c0ca89adcebc3c0: app/globals.css cải thiện nền tìm kiếm quản trị theo token, focus bàn phím, cỡ chữ 16px và vùng chạm 44px trên mobile; tab sản phẩm dễ cuộn và tiêu đề hộp thoại dài có thể xuống dòng.
- Đã đọc lại tệp sau ghi, đối chiếu đoạn bổ sung: khớp. Chưa chạy Chromium, build, E2E hoặc CI mới. PR #39 vẫn nháp, head 4a7f056b6e2e28a3722d838cb4c0569a65c6a126; chưa xác minh lại CI. Chưa kiểm tra cấu hình deploy, backup/rollback production. Không merge/deploy.
- Tiếp theo: kiểm ảnh 390/1440, bàn phím và forced-colors; kiểm CI đúng head, tiếp tục P0/P3 chức năng độc lập. Khôi phục bằng revert commit CSS trên nhánh PR; không tác động dữ liệu. https://github.com/infiniti-money/website/pull/40 — https://github.com/infiniti-money/website/actions

## 15/12/2026 — 17:00 (UTC+7), P2/P3
- PR #40, nhánh fix/p2-glass-accessibility, base main 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 1164ac73c3002a217729a49728beeeb7aa5d870b. Commit 8e92741fd31d118bfd62395c274fe345cb825a96: app/globals.css sửa biểu mẫu mobile từ cỡ chữ 12px lên 16px, vùng chạm 44px (trừ checkbox/radio), lưới một cột ở 520px, giới hạn chiều rộng và vùng an toàn đáy drawer, focus tương phản cao.
- Đã đọc lại CSS sau ghi và đối chiếu toàn bộ nội dung: khớp. Chưa chạy build, Chromium, E2E, CI mới; chưa xác minh cấu hình deploy, smoke, backup/rollback production. PR #39 head 4a7f056b6e2e28a3722d838cb4c0569a65c6a126; chưa xác minh CI lượt này. Không merge/deploy.
- Tiếp theo: kiểm biểu mẫu 390/1440px, Safari iOS, forced-colors; tiếp tục P0/P3 độc lập. Khôi phục bằng revert commit CSS trên nhánh PR, không tác động D1/R2. https://github.com/infiniti-money/website/pull/40 — https://github.com/infiniti-money/website/actions

## 17/12/2026 — 23:57 (UTC+7), P2/P5
- PR #40, nhánh fix/p2-glass-accessibility. Commit c9cbde4970549f40d3e3c9ddf6b7f17811308691: app/globals.css cải thiện vùng an toàn, cuộn hộp tư vấn, tương phản và vùng chạm. Blob nền a47214242fa2ac48ab9a90710520aff1a8f43fc6; chưa xác minh SHA HEAD nền.
- Đã đọc AGENTS.md, roadmap và CSS; chưa chạy build, Chromium, WebKit, E2E hoặc CI mới. Chưa xác minh production, không merge/deploy.
- Tiếp theo: kiểm màn hình hẹp và chiều cao thấp, sáng/tối, CI đúng SHA; tiếp tục P0/P4 độc lập. Khôi phục bằng revert commit CSS. https://github.com/infiniti-money/website/pull/40 — https://github.com/infiniti-money/website/actions


## 21/12/2026 — 12:27 (UTC+7), P2/P7 — Sửa tìm kiếm quản trị bị co về ẩn trên mobile

- Tiếp tục PR #40, nhánh `fix/p2-glass-accessibility`; head nền trước sửa đã xác minh: `71e0fc8803c07b0967f9124b1eb5a778bf1e1dc3`.
- Bằng chứng lỗi: workflow Local integration run `50697853019`, job `156439717876`, bước Chromium tại `scripts/verify-browser.mjs:70` chờ textbox “Tìm sản phẩm trong quản trị” hiển thị nhưng timeout 30 giây. Log ghi locator resolve tới input có thuộc tính `aria-label` đúng nhưng trạng thái hidden. Build và các bài kiểm thử HTTP/D1/R2/SEO trước bước Chromium đều đạt.
- Nguyên nhân trực tiếp theo CSS: `.admin-toolbar` là flex một hàng chứa ô tìm kiếm và nhiều nút Excel/nhập sản phẩm; trên 390px, ô tìm kiếm bị co khi không cho toolbar wrap.
- Thay đổi: `app/globals.css` bật `flex-wrap` cho toolbar, đặt flex-basis/min-width cho ô tìm kiếm; tại 520px trở xuống, ô tìm kiếm chiếm hàng riêng, nút thao tác được phép xuống dòng. Không thay đổi API hoặc dữ liệu.
- Commit: `4526cd4f9c3629017d5b6fe829ad8a04e0bbf4b1`.
- Kiểm thử: chưa chạy lại Chromium sau sửa. Bằng chứng trước sửa: build thành công, 18 kiểm tra commerce, 12 content/payment, 7 service article, 8 regional SEO, booking history, report, pagination và admin payload đều đạt; browser test dừng ở textbox tìm kiếm quản trị. Không coi CI cũ là đạt.
- Trạng thái: PR #40 tiếp tục mở Draft; chưa merge/deploy. Không thay đổi D1/R2.
- Khôi phục: revert commit CSS trên nhánh PR #40.
- Tiếp theo: mở PR head mới để chạy lại CI; xác nhận textbox hiển thị tại 390px và 1440px, sau đó tiếp tục kiểm thử bàn phím, forced-colors, reduced transparency/motion.

## 21/12/2026 — P2, bổ sung forced-colors và reduced-motion

- Mục tiêu: cải thiện khả năng tiếp cận cho người dùng Windows High Contrast/forced-colors và thiết bị bật giảm chuyển động; tiếp tục phát triển độc lập, không chờ nghiệm thu production.
- Trạng thái trước: PR #40, nhánh `fix/p2-glass-accessibility`, head `c594cd35b17bdfca9d9ea4f58da7914ce2bd7cf5`; CSS đã có focus-visible và một số quy tắc forced-colors/reduced-motion nhưng chưa bao phủ đồng nhất bề mặt glass, trạng thái vô hiệu hóa và animation toàn cục.
- Thay đổi: `app/globals.css` — commit `164a1bd5fb7526cbea143cc40d07d9bbedb83b12`. Bổ sung màu hệ thống Canvas/CanvasText/Highlight/GrayText, viền rõ cho bề mặt glass và trạng thái, tắt backdrop-filter trong forced-colors; chuẩn hóa giảm animation/transition và cuộn mượt trên toàn giao diện khi prefers-reduced-motion.
- PR: https://github.com/infiniti-money/website/pull/40
- Kiểm thử lượt này: chưa chạy Chromium 390/1440, forced-colors thực tế, reduced-motion thực tế, WebKit, TypeScript hoặc build trên SHA mới. Không coi CSS tĩnh là nghiệm thu.
- P0 vẫn chặn phát hành: smoke production cũ 4/17; chưa có deployed SHA, deployment events hoặc runtime routing/logs. Chưa kết luận nguyên nhân gốc 404/401.
- P1/P3/P5: PR #39 (Checkout), #36 (Dashboard/phân trang), #43 (Infiniti Care calendar) vẫn mở; cần kiểm tra CI đúng head và tích hợp từng phần khi đủ điều kiện.
- D1/R2: không thay đổi staging hay production trong lượt này; không chạy migration hoặc thao tác dữ liệu.
- P6/P7/P8: chưa xác minh backup/restore, rollback, security, SEO/PWA và gate production đầy đủ. Không merge/deploy/release.
- Khôi phục: revert commit `164a1bd5fb7526cbea143cc40d07d9bbedb83b12` trên nhánh PR #40; không ảnh hưởng dữ liệu.
- Việc tiếp theo: xác minh CI trên head mới; mở rộng kiểm thử thực tế 390/1440 và WebKit; truy cập hosting/deployment logs qua quyền được cấp để xác định deployed SHA và route 404/401; tiếp tục luồng Checkout và phân trang trên các PR riêng.


## 21/12/2026 — 12:59 (UTC+7), P2/P7 — Bổ sung kiểm thử accessibility và WebKit

- PR #40, nhánh `fix/p2-glass-accessibility`, mở rộng kiểm thử tại hai viewport 390×844 và 1440×900.
- `scripts/verify-browser.mjs`: xác minh `prefers-reduced-motion`, scroll behavior và thời lượng transition; bật `forced-colors: active`, điều hướng bàn phím và xác nhận focus outline hiển thị; lưu ảnh forced-colors.
- `scripts/verify-webkit.mjs`: thêm luồng WebKit riêng cho viewport 390/1440, không tràn ngang, theme sáng/tối, mở dialog đặt lịch và route lịch riêng tư; chỉ gọi loopback, không dùng cookie production.
- `.github/workflows/integration.yml`: cài Chromium + WebKit trên runner tạm; `scripts/verify-local-integration.sh` chạy WebKit sau Chromium.
- Commit: `7d2d36b801833b1f16dcdd19e7328388120e5711`, `ec730363588f7e89c25f6c90d9d3363d18af2ad2`, `0dab1bf00093b86ef214148e038fa8af29911e39`, `4459c16e054943db71022c90a31d532b445c5c2f`.
- Chưa có CI head mới tại thời điểm ghi; chưa xác nhận WebKit/forced-colors chạy thành công. Không thay đổi dữ liệu hoặc hosting.
- Rollback: revert các commit test/workflow trên nhánh PR #40; không ảnh hưởng mã runtime production.
- Việc tiếp theo: kiểm CI head mới; sửa lỗi thực tế nếu WebKit phát hiện tràn ngang hoặc khác biệt dialog; giữ PR chưa merge cho đến khi CI đạt.
