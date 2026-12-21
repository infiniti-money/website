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

## 08/12/2026 — 10:59, P3

- Main 10c86b256e2f28ad98be77a15981dc419a3b0ff9; #35 phân kỳ 3 commit trước, 18 commit sau main, hai CI cũ đạt, chưa có review. Giữ #35 để đối chiếu, không force push.
- Nhánh fix/p3-admin-trend-main-sync, PR #36 draft: lib/admin-metrics.mjs commit 3550b7fccf964496d1fb5f34a3b54942a17efce4; scripts/verify-catalog-admin.mjs commit 3c50bfbb6a1f3e79f9b793f00c87b2e1d4cd15f4, chuyển bản vá #35 và thêm hai assertion biên kỳ.
- Đã mở PR kích hoạt CI; chưa xác minh kết quả trên head mới. P0 chưa xác định SHA production; wrangler.toml và wrangler.json tại main trả 404. Chưa nghiệm thu deploy, backup/rollback hoặc review.
- Tiếp theo: kiểm CI đúng head #36, chạy bộ catalog-admin, đối chiếu #35 và chỉ giữ một ứng viên merge; tìm cấu hình deploy thực tế. Rollback: đóng #36 hoặc revert commit mã/test; không thay đổi D1/R2.

## 16/12/2026 — 02:55 (UTC+7), P3/P7

- PR #36, nhánh fix/p3-admin-trend-main-sync; base theo PR 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 0ef3e13a616b8b7498295343f4367121717efe40.
- lib/admin-metrics.mjs: ngưỡng tồn kho không hợp lệ dùng mặc định 5 thay vì mất cảnh báo; commit 4878440b5086130aa668b567f7ccfc6412ad34e0. Kiểm tra JS trực tiếp 7/7 đạt.
- scripts/verify-catalog-admin.mjs: thêm 5 assertion, commit 3bd4f5bdace377e856cd4b9bb9d13fdcbdf51e1f; chưa chạy Node/CI/build/E2E. PR: https://github.com/infiniti-money/website/pull/36 ; CI: https://github.com/infiniti-money/website/actions .
- P0: ba đường dẫn app/api/auth/{login,logout,me}/route.ts trả NOT_FOUND (GitHub API 404); chưa xác định route thực tế hoặc cấu hình deploy. Chưa xác minh issue, CHANGELOG, backup/rollback production. Không merge/deploy.
- Tiếp theo: chạy bộ Node, kiểm CI đúng head, xác minh giao diện quản trị và route API thực tế. Khôi phục bằng revert hai commit trên nhánh phát triển; không thay đổi D1/R2.

## 16/12/2026 — 05:58 (UTC+7), P3/P7

- PR #36: https://github.com/infiniti-money/website/pull/36 ; nhánh fix/p3-admin-trend-main-sync; base theo PR 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa e2176d484efa9900b161a7776fe8ad8249cb5213 (bản vá định danh tồn kho đã xác minh).
- lib/admin-metrics.mjs: từ chối kỳ không nguyên, âm, vô hạn hoặc ngày ngoài miền Date; trả báo cáo rỗng thay vì mở rộng phạm vi hoặc ném lỗi. Commit f2ca122e32b9bba385eeb17b9e0e433cf9debb5b.
- scripts/verify-catalog-admin.mjs: thêm 7 assertion cho kỳ lỗi và định danh tồn kho; commit 3bfdeff8676623c090f1cabc45f2c4c4aa68cba0. Chưa chạy Node, CI, build/E2E. CI: https://github.com/infiniti-money/website/actions .
- Chưa xác minh cấu hình deploy, issue, roadmap, CHANGELOG hoặc backup/rollback production. Không merge/deploy. Tiếp theo: chạy bộ kiểm thử, xử lý tổng doanh thu vượt miền số an toàn và P0. Khôi phục bằng revert hai commit mới; không tác động D1/R2.


## 17/12/2026 — 02:58 (UTC+7), P3/P7

- PR #36: https://github.com/infiniti-money/website/pull/36 ; nhánh fix/p3-admin-trend-main-sync; base theo PR 10c86b256e2f28ad98be77a15981dc419a3b0ff9; head trước sửa 6d9becde2781f9ee3ec235ffc51b3a6fa6933529.
- lib/admin-metrics.mjs: chặn xuất CSV khi số đơn đã thanh toán và chờ xử lý vượt tổng số đơn; dùng phép trừ tránh tràn. Commit f26a135ac8996a72bda241ed1391315f5e44dfed; blob 145c56c995878efd147c0b4171d9e9d8f817bcad.
- Đối chiếu logic điều kiện 5/5 ca trong JS; chưa chạy module Node, build, E2E hoặc CI. CI: https://github.com/infiniti-money/website/actions .
- Chưa xác minh issue, roadmap, cấu hình triển khai, CHANGELOG hoặc xử lý ngoại lệ Dashboard. Không merge/deploy. Tiếp theo: xử lý ngoại lệ Dashboard, kiểm thử hồi quy, chuyển P0/P4 độc lập. Khôi phục: revert f26a135 trên nhánh phát triển; không tác động D1/R2.


## 17/12/2026 — 09:04 (UTC+7), P3/P7

- PR #36: https://github.com/infiniti-money/website/pull/36 ; nhánh fix/p3-admin-trend-main-sync; blob nền 38d4d49bc8271f3dd1dcdee9337257aa34f5e62a; commit mã 61f88e5998416845f200d53ce68a13748471b6d1.
- lib/admin-metrics.mjs: biểu đồ hỗ trợ kỳ 1–366 ngày; kỳ 0 hoặc ngoài giới hạn trả mảng rỗng thay vì ngầm dùng 7 ngày. Giới hạn nhằm bảo vệ bộ nhớ; chưa xác minh giao diện xử lý kỳ tất cả.
- Chưa chạy Node, build, E2E, CI; chưa xác minh HEAD main, issue, cấu hình triển khai và CHANGELOG. CI: https://github.com/infiniti-money/website/actions . Không merge/deploy.
- Tiếp theo: kiểm thử hồi quy kỳ 14/90/366/367, xử lý kỳ tất cả tại Dashboard và chuyển P0/P1. Khôi phục: revert commit mã trên nhánh phát triển; không tác động D1/R2.


## 21/12/2026 — 12:27 (UTC+7), P3/P7 — Biểu đồ doanh thu toàn kỳ

- Tiếp tục PR #36, nhánh `fix/p3-admin-trend-main-sync`; base theo PR: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; head nền đã xác minh trước lượt: `4988b49250fba4c55b6ce7b4d3e4d8920f7574ca`.
- Trạng thái trước: Dashboard cho phép chọn kỳ “Tất cả” (`days=0`) nhưng `dailyPaidTrend()` chỉ nhận 1–366 ngày, khiến biểu đồ rỗng trong khi báo cáo tổng hợp có dữ liệu.
- Thay đổi mã:
  - `lib/admin-metrics.mjs`: kỳ 0 gom doanh thu đã thanh toán theo tháng Việt Nam (`Asia/Ho_Chi_Minh`), khử trùng mã đơn, bỏ ngày không hợp lệ, loại đơn hủy và kiểm tra tràn số nguyên an toàn cả toàn kỳ lẫn từng tháng.
  - `components/shop/admin.tsx`: đổi tiêu đề, chú giải và nhãn bảng thành “theo tháng” khi chọn “Tất cả”; các kỳ hữu hạn vẫn hiển thị theo ngày.
  - `scripts/verify-catalog-admin.mjs`: thêm kiểm thử ba tháng, múi giờ Việt Nam, đơn hủy, ngày lỗi và kỳ âm/NaN.
- Commit thực tế trên nhánh: `2c4fbeb3d310569f676b498de876c061bc844cba` (metrics), `46dfba849ed671b6fd6035e7bb131cdef33f770d` (test), `39df78197442cd807dc4de48321eda50d54ee6b0` (điều chỉnh mốc timezone), `4ea637e5b193ed0dd5913401612568051eea0854` (UI), `f5f9a2eca1ee7448877c3d45fe36608082763f99` (sửa biểu thức kiểm tra timezone).
- Kiểm tra thực tế trong Node v22.16.0 trên đoạn thuật toán tháng trích từ bản vá: 2/2 kiểm tra đạt (gom đúng ba tháng theo giờ Việt Nam; từ chối tổng vượt `Number.MAX_SAFE_INTEGER`). Chưa chạy trực tiếp `node scripts/verify-catalog-admin.mjs`, TypeScript, lint, build, E2E hoặc CI trên head mới.
- P0: PR #32 đã merge (`d6c814cda54390ee262a8c0de7bb1990723a59d4`), nhưng bằng chứng smoke cũ 4/17 (7 lỗi 404, 6 phản hồi 401 không đạt cache policy) chưa đủ xác định SHA production hoặc nguyên nhân gốc. Các đường dẫn cấu hình từng dò như `wrangler.jsonc` và `wrangler.toml` không tồn tại ở vị trí đã hỏi; không suy diễn cấu hình deploy.
- P1: PR #39 vẫn Draft, head `d5056136f548b8e53e8c369bf8b7ce9cc50bd246`; chưa chạy CI mới trên head.
- P2: PR #40 mở, head `71e0fc8803c07b0967f9124b1eb5a778bf1e1dc3`; chưa nghiệm thu Chromium/WebKit.
- Trạng thái sau: phát triển P3 đã có commit, chưa merge/deploy/release. D1/R2 và Infiniti Care chưa thay đổi trong lượt này.
- Rollback: revert các commit mã/test/UI của lượt này trên nhánh PR #36; không sửa dữ liệu D1/R2. Không revert các commit lịch sử trước lượt.
- Việc tiếp theo: chạy bộ kiểm thử Node nguyên bản trong checkout, kiểm tra CI đúng head #36; tiếp tục phân trang quản trị và báo cáo. P0 cần lấy danh sách workflow/route/config triển khai thực tế và log smoke có request path/status/cache policy đã loại PII; không truy cập hoặc ghi bí mật.


## 21/12/2026 — 12:27 (UTC+7), P3/P7 — Hợp đồng phân trang quản trị

- Tiếp tục PR #36, nhánh `fix/p3-admin-trend-main-sync`. Head nền đầu lượt `4988b49250fba4c55b6ce7b4d3e4d8920f7574ca`; các commit biểu đồ doanh thu theo tháng đã ghi ở mục ngay trước.
- Phát hiện: giao diện chỉ xác thực kiểu mảng/số nguyên của phản hồi phân trang; chưa từ chối count âm, page/pages ngoài miền, số trang không khớp count hoặc payload vượt kích thước trang 25.
- Thay đổi:
  - `lib/admin-list-contract.mjs`: thêm `isValidAdminPage()`, kiểm tra shape, count không âm, page/pages dương, page không vượt pages, pages khớp count với page size 25, tối đa 25 dòng.
  - `components/shop/admin.tsx`: dùng hợp đồng mới trước khi render; đồng bộ page state nếu server clamp trang về phạm vi hợp lệ.
  - `scripts/verify-admin-pagination.mjs`: thêm 10 trường hợp hợp đồng hợp lệ/không hợp lệ.
- Commit mới: `bf473dda616e3886b415cb522fff6b32680e94e0` (helper), `a4c9076159f4929929df8a17105528104cbff475` (UI), `f9f0169a966b76da47788cdaf4d629e0839a684e` (test).
- Kiểm tra thực tế: Node v22.16.0 chạy bộ assertion độc lập cho helper, **13/13 đạt**. Chưa chạy `node scripts/verify-admin-pagination.mjs` đầy đủ (có SQLite), TypeScript, lint, build, E2E hoặc CI trên head mới.
- Trạng thái: PR #36 vẫn mở, chưa merge/deploy/release; D1/R2 không thay đổi. CI query head trước các commit phân trang trả 0 workflow run; cần truy vấn lại head mới.
- Khôi phục: revert ba commit helper/UI/test trên nhánh PR #36; không tác động dữ liệu.
- Tiếp theo: chạy trực tiếp hai bộ kiểm thử quản trị, kiểm CI đúng SHA; tiếp tục P0 truy nguyên hosting runtime, P1 Checkout và P2 responsive. Không merge nếu CI bắt buộc chưa đạt.


## 21/12/2026 — 12:27 (UTC+7), P3/P7 — Bổ sung kiểu cho hợp đồng phân trang

- Bổ sung JSDoc `AdminPageResponse` và type predicate `isValidAdminPage(value: unknown)` trong `lib/admin-list-contract.mjs`, để TypeScript nhận diện rõ phản hồi đã qua kiểm tra thay vì dựa vào kiểu ngầm.
- Commit: `25e853803c08333cd58899a34032732975962666`.
- Chưa chạy TypeScript hoặc CI; kiểm thử helper độc lập 13/13 ở lượt trước vẫn là bằng chứng duy nhất cho logic runtime, không phải xác nhận kiểu.
- Khôi phục: revert commit JSDoc/type predicate trên nhánh PR #36.

## 21/12/2026 — 15:58 (UTC+7), P3/P7 — Đối soát hợp đồng báo cáo quản trị

- Tiếp tục PR #36 trên nhánh `fix/p3-admin-trend-main-sync`; SHA nền của lượt: `8e24c8e6b6e19daf115701aa537465bcdf9c707f`; base main theo PR: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- Phát hiện: giao diện chỉ từ chối tổng biểu đồ vượt tổng doanh thu, nhưng vẫn chấp nhận tổng thấp hơn; ngày biểu đồ sai định dạng, trùng hoặc không theo thứ tự cũng chưa bị từ chối. Các trường hợp này có thể làm dashboard hiển thị số liệu không khớp báo cáo CSV.
- Thay đổi: `lib/admin-report-contract.mjs` bổ sung `isValidAdminReport()` để kiểm tra shape, miền số, kỳ báo cáo, số điểm, định dạng/ngày lịch hợp lệ, thứ tự tăng dần, tràn tổng và điều kiện tổng biểu đồ bằng chính xác `report.collected`.
- `components/shop/admin.tsx` sử dụng hợp đồng mới trước khi đưa phản hồi vào state; vẫn gọi `reportCsv()` để xác thực thêm hợp đồng xuất CSV.
- `scripts/verify-admin-report-contract.mjs` bổ sung 13 ca cho dữ liệu hợp lệ, thiếu điểm, sai tổng, ngày trùng/đảo thứ tự/ngày không tồn tại, tràn số, kỳ sai và biểu đồ theo tháng.
- Commit UI: `955d9c4406887cef9f13b6185f5c6450b96c9452`; helper: `6076801abdba577aecf8062fed99f0800b66d4e8`; test: `61140b2b76b36eff52f751f728a0f52a997853fd`. PR #36: https://github.com/infiniti-money/website/pull/36 .
- Kiểm thử thực tế: Node v22.16.0 chạy `node /tmp/website-p3-check/scripts/verify-admin-report-contract.mjs`; kết quả `13 ca hợp đồng báo cáo quản trị đạt`. Đây là bản sao đúng nội dung helper/test mới, chưa phải chạy trong checkout repo.
- Chưa chạy TypeScript, lint, build, E2E, toàn bộ `pnpm test:catalog-admin`, `pnpm test:admin-pagination` hoặc CI trên head mới `61140b2b76b36eff52f751f728a0f52a997853fd`. CI thành công trước đó của PR #36 chỉ áp dụng cho head cũ `8e24c8e6b6e19daf115701aa537465bcdf9c707f`.
- Trạng thái sau: PR #36 mở, `mergeable=true`, chưa merge/deploy/release. Không thay đổi D1/R2 hoặc dữ liệu production. P0 production smoke/SHA đang chạy vẫn chưa được xác minh.
- Khôi phục: revert ba commit UI/helper/test nêu trên trên nhánh PR #36; không tác động dữ liệu.
- Tiếp theo: chạy test Node trong checkout, TypeScript/lint/build; truy vấn CI theo head mới; tiếp tục xử lý P0 production smoke và P1 checkout độc lập. Không merge khi CI/review bắt buộc chưa đạt hoặc nếu merge kích hoạt production chưa nghiệm thu.
### Bổ sung cùng lượt — đăng ký lệnh kiểm thử và trạng thái GitHub

- `package.json`: thêm script `test:admin-report` chạy `node scripts/verify-admin-report-contract.mjs`; commit `c8289abec378f579a4c6ad21125f17d4a84113bb`.
- Head PR #36 sau thay đổi: `c8289abec378f579a4c6ad21125f17d4a84113bb`. Truy vấn workflow `pull_request` theo SHA này trả danh sách rỗng; chưa có CI mới.
- GitHub hiện trả `mergeable=false` cho PR #36 sau khi cập nhật; chưa có thông tin nguyên nhân xung đột. Không force push, không rebase mù hoặc ghi đè nhánh. Cần truy vấn trạng thái merge/conflict và xử lý bằng thay đổi an toàn sau khi xác định chính xác.
- Chưa có thay đổi phát hành hoặc production; không tạo release/deploy.