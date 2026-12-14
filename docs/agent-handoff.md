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

## 13/12/2026 — 22:00, P6/P7

- Nhánh fix/p6-seo-preview-origin, PR #38, commit mã 3ff3db640da82e879c11c532ca9db5934f57ed39. Sửa scripts/verify-regional-seo.mjs: giới hạn origin loopback, chặn redirect GET/PATCH quản trị.
- Đã đọc AGENTS.md, roadmap, bàn giao, package.json và PR mở #35–37; chọn việc độc lập với doanh thu/PWA. Chưa chạy Node/E2E/CI mới, chưa xác minh SHA production, cấu hình deploy, backup/rollback. Không merge/deploy.
- Tiếp theo: kiểm thử URL không hợp lệ và redirect, chạy SEO local, xác minh CI đúng head và production smoke. Rollback: revert commit mã hoặc đóng PR chưa merge; không tác động D1/R2.

## 13/12/2026 — 23:00, P6/P7

- PR #38, nhánh fix/p6-seo-preview-origin: commit 7a0c66a4eb1041bbd1cd8aaf260341234cd20f1e, scripts/verify-regional-seo.mjs. Kiểm tra HTTP 200 khi phục hồi bài viết preview, đọc lại trạng thái/tags/body; chặn redirect ở hai GET còn lại; sửa bộ đếm PASS.
- CI Quality và Local integration đều success trên head cũ 9fc45f012e494d99ba35912a777f0ed1d9f33cda (49124829197, 49124829227). Chưa chạy Node/E2E hoặc xác minh CI head mới. Không dùng CI cũ làm gate mới.
- Đã đọc AGENTS.md, roadmap, main package.json, vite.config.ts: binding D1/R2 local placeholder; chưa xác minh cấu hình deploy production, SHA production, backup/rollback. PR #35–38 đang mở; chọn tiếp tục #38 để tránh trùng phạm vi. Không merge/deploy.
- Tiếp theo: kiểm CI head mới, kiểm thử lỗi phục hồi và redirect trên preview cô lập; xác minh smoke production chỉ đọc. Rollback: revert commit mã trên nhánh PR; không thay đổi dữ liệu production.

## 14/12/2026 — 01:00, P6/P7

- PR #38, nhánh fix/p6-seo-preview-origin, commit mã `083a77a47c7962b0cc37365b5d716817d77f0560`: scripts/verify-regional-seo.mjs dùng AbortSignal.timeout(15000) cho mọi HTTP request, giữ nguyên redirect policy.
- CI Quality checks và Local integration checks success trên head trước sửa ea4fe2fb27913cf2d3caeb45200ac7ae5659d5ea. Đọc lại mã sau commit; chưa chạy Node/E2E hoặc CI head mới. PR #35–38 còn mở; chưa xác minh production SHA, backup/rollback hoặc smoke mới.
- Tiếp theo: kiểm thử timeout/redirect trên preview cô lập, xác minh CI head mới; không merge/deploy khi thiếu gate. Rollback: revert commit mã trên nhánh PR; không tác động D1/R2.

## 14/12/2026 — 03:04, P6/P7

- PR #38, nhánh fix/p6-seo-preview-origin, commit mã `b1ac3ceee349f26ef4edae34a3762a89cd06ff90`: kiểm tra cookie phiên preview không rỗng; không đưa body phản hồi PATCH vào thông báo lỗi.
- Đã đọc AGENTS.md, bàn giao và PR #38 (draft, mergeable, head trước sửa e6d363c). Chưa chạy Node/E2E hoặc xác minh CI mới; chưa xác minh production, backup/rollback. Không merge/deploy.
- Tiếp theo: kiểm thử đăng nhập preview thiếu cookie và PATCH lỗi, xác minh CI đúng head. Rollback: revert commit mã trên nhánh PR; không tác động D1/R2.


## 14/12/2026 — P6/P7: xác minh đăng nhập preview
- Nhánh `fix/p6-seo-preview-origin`, PR #38, commit mã `418db79833a0cc672c7afe171ffe1b10550b172b`.
- `scripts/verify-regional-seo.mjs`: kiểm tra HTTP đăng nhập và cấu trúc từng cookie, không in giá trị cookie.
- Test: chưa chạy Node/E2E; cần xác minh mã HTTP thực tế của endpoint và CI head mới. Chưa nghiệm thu production.
- Tiếp theo: kiểm thử đăng nhập, phân biệt lỗi chính và lỗi phục hồi; rà PR còn mở.
- Rollback: revert commit mã trên nhánh phát triển, không force push. Không deploy.


## 14/12/2026 — P6: phân biệt lỗi phục hồi
- Nhánh `fix/p6-seo-preview-origin`, PR #38; commit mã: `7de308c0b2d012da37f1e7311c10bb4559e13e6a`.
- `scripts/verify-regional-seo.mjs`: giữ cả lỗi chính và lỗi phục hồi bằng AggregateError; không in nội dung bài viết khi so sánh phục hồi thất bại.
- Chưa chạy Node/E2E hoặc xác minh CI head mới. Chưa nghiệm thu production, không merge/deploy.
- Tiếp theo: kiểm thử cả hai lỗi đồng thời, rà CI và các PR độc lập.
- Rollback: revert commit mã trên nhánh phát triển, không tác động production.

## 14/12/2026 — P6/P7
- PR #38, nhánh fix/p6-seo-preview-origin, commit mã 5fbef4313b93a732daed693e47d50715fda4d013: scripts/verify-regional-seo.mjs, từ chối cookie phiên trùng tên.
- Chưa chạy Node/E2E/CI mới; chưa xác minh production. Tiếp theo: kiểm thử cookie trùng tên và CI, chuyển sang checkout độc lập. Rollback: revert commit mã trên nhánh, không tác động D1/R2.
