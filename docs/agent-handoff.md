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


## 21/12/2026 — 14:00 (UTC+7), P0/P7 — kiểm tra hợp đồng đầu vào Diagnostics

- Mục tiêu: chặn đầu vào HTTP/status và danh sách status kỳ vọng sai kiểu hoặc ngoài miền hợp lệ trước khi chẩn đoán production smoke; không thay đổi hợp đồng cho status hợp lệ.
- Trạng thái trước: hàm diagnose gọi trực tiếp expected.includes(status) và không xác thực miền status. Dữ liệu cấu hình sai có thể gây lỗi runtime hoặc phân loại sai.
- Trạng thái sau: mã và bộ hồi quy được cập nhật trên nhánh fix/p0-diagnostics-input-contract-20261221b; chưa merge, chưa deploy, chưa phát hành.
- SHA nền: nhánh được tạo từ ref main qua GitHub; chưa truy xuất được SHA main trong lượt này. Không ghi SHA nền suy đoán.
- Tệp: scripts/production-diagnostics.mjs, scripts/verify-production-diagnostics.mjs, docs/agent-handoff.md.
- Thay đổi: status phải là số nguyên 100–599; expected phải là mảng không rỗng chỉ gồm status nguyên 100–599. Trả mã INVALID_STATUS hoặc INVALID_EXPECTATION khi sai. Bảo toàn phân loại redirect, 304, 404 và các điều kiện MIME/cache/catalog hiện có.
- Kiểm thử dự kiến: node scripts/verify-production-diagnostics.mjs (18 assertion Diagnostics + 18 ca Cache-Control = 36 ca). Chưa chạy trong checkout repo ở thời điểm ghi mục này.
- Chưa chạy: TypeScript, build, Chromium/E2E, CI mới, production smoke 17 endpoint, backup/restore hoặc rollback production.
- Lỗi cụ thể/blocker: .github/workflows không thể liệt kê qua connector (UNKNOWN: Action failed); đường dẫn scripts/production-smoke.mjs không tồn tại ở main; chưa xác định workflow deploy, SHA đang chạy production, nguyên nhân các 404/401 hoặc quyền backup/rollback. PR #39 head d5056136f548b8e53e8c369bf8b7ce9cc50bd246 có Quality checks và Local integration checks success, Codex review không có findings; đây là CI của PR #39, không phải CI của nhánh P0 mới.
- Khôi phục: đóng PR/nhánh nếu chưa merge; nếu đã tích hợp thì revert riêng các commit trên nhánh này. Không thay đổi D1/R2 hoặc dữ liệu production.
- Việc tiếp theo: chạy test Node trên đúng nhánh; truy vấn CI theo head SHA mới; xác định workflow và nguồn route smoke; tiếp tục đối chiếu P0. Chỉ merge khi mọi gate nhánh đích đạt và không kích hoạt production chưa nghiệm thu.


## 21/12/2026 — 14:08 (UTC+7), cập nhật P0/P7 PR #45

- Commit mã: e847d74845d746878e55894b28c01c39ec049548; commit kiểm thử: 7274d53b1d8a9357384c9bbb540b19a0dc7e367b; commit bàn giao ban đầu: 050fb0741551cb332e53bab5ab00484146e5924c.
- PR #45: https://github.com/infiniti-money/website/pull/45 — nhánh fix/p0-diagnostics-input-contract-20261221b → main; draft, chưa merge. Head SHA hiện tại tại lúc mở PR: 050fb0741551cb332e53bab5ab00484146e5924c.
- Kiểm thử thực tế: chạy Node v22 có sẵn trong container trên bản sao đúng nội dung đã ghi vào hai tệp mã; lệnh node /tmp/website-p0-check/verify-production-diagnostics.mjs; kết quả: 36 kiểm tra hợp đồng Diagnostics đạt. Đây không phải chạy pnpm trong checkout repository.
- CI theo head SHA của PR #45: Quality checks queued (run 50747486950); Local integration checks in_progress (run 50747486949). Chưa có kết luận pass/fail; không dùng kết quả CI của PR #39 thay thế.
- Review PR #45: chưa có review ghi nhận tại thời điểm truy vấn.
- Chưa merge/deploy/release; không có thao tác production, D1 hoặc R2. Rollback: đóng PR #45 hoặc revert các commit của nhánh nếu được tích hợp.


## 21/12/2026 — 14:56 (UTC+7), P0/P7 — xử lý mảng status kỳ vọng thưa

- Mục tiêu: tiếp tục sửa lỗi thực chất trong P0 diagnostics và bổ sung hồi quy, không chờ CI để phát triển.
- Trạng thái trước: PR #45 đang mở dạng Draft; bộ xác thực dùng `Array.prototype.some`, bỏ qua các ô trống trong mảng thưa như `new Array(1)`, khiến cấu hình status không hợp lệ không bị từ chối ngay tại bước xác thực.
- Trạng thái sau: trên nhánh `fix/p0-diagnostics-input-contract-20261221b`, thay bằng `Array.from(expected).some(...)` để kiểm tra cả ô trống; thêm ca hồi quy `new Array(1)` kỳ vọng `INVALID_EXPECTATION`.
- SHA nền theo lịch sử PR: commit bàn giao trước lượt này `888464df` (viết tắt đã ghi ở phiên trước); SHA đầy đủ chưa được xác minh trong lượt này, không suy đoán.
- Commit mã: `f1cc82c1f970d5d34216214125b54776960124be`; commit kiểm thử: `6b53538727c5d27c9823e5e2025c29943c679c63`. PR #45: https://github.com/infiniti-money/website/pull/45.
- Tệp thay đổi: `scripts/production-diagnostics.mjs`, `scripts/verify-production-diagnostics.mjs`, `docs/agent-handoff.md`.
- Kiểm thử: chưa chạy Node trực tiếp trên checkout repository trong lượt này; chưa có kết quả CI cho head mới. Ca hồi quy đã được thêm vào bộ kiểm thử, không tuyên bố đã đạt.
- Chưa làm: TypeScript, build, E2E/Chromium, production smoke, backup/restore, xác minh SHA production và deploy. Không thay đổi D1/R2 hoặc production.
- Lỗi/blocker: chưa có checkout runtime để chạy test repo; trạng thái workflow cho SHA mới chưa truy xuất. PR #45 vẫn Draft, chưa merge.
- Khôi phục: revert riêng hai commit mã và test trên nhánh PR; không ảnh hưởng dữ liệu. Không sửa main hoặc bỏ qua branch protection.
- Việc tiếp theo: chạy `node scripts/verify-production-diagnostics.mjs` trên checkout đúng head; kiểm tra CI theo head SHA mới; tiếp tục xử lý P0 production smoke và một hạng mục P3 độc lập.
