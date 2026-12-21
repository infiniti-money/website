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


## 21/12/2026 — 12:27 (UTC+7), P5/P7 — Việt hóa lịch Infiniti Care

- Nhánh `feat/p5-infiniti-care-calendar-vi-20261221`, tạo từ main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- Mục tiêu: lịch `.ics` gửi cho khách hàng phải dùng nội dung tiếng Việt và không phát sinh exception nếu thời điểm đóng dấu không hợp lệ.
- Thay đổi:
  - `lib/booking-calendar.mjs`: đổi SUMMARY/DESCRIPTION sang tiếng Việt; từ chối booking không hợp lệ, ngày/khung giờ không hỗ trợ và `now` không phải Date hợp lệ trước khi tạo ICS.
  - `scripts/verify-booking-calendar.mjs`: thêm kiểm thử nội dung tiếng Việt, `Date(NaN)` và booking null.
- Commit: `0550a2ff9ff6635802c04ade7f777e43e29d233d`, `cf3b6f5c848738bc13f81afc6aa264371cf2076b`, `9ceef8ec09fdd2f9bce3780ad702b0634fabfdc7`.
- Kiểm thử Node v22.16.0 trên thuật toán đã đối chiếu: **13/13** kiểm tra đạt (múi giờ +07, thời gian UTC, nội dung Việt, ngày/slot/ID sai, booking null và Date lỗi). Chưa chạy script nguyên bản trong checkout, TypeScript, build hoặc CI.
- Trạng thái: chưa tạo PR tại thời điểm ghi; không thay đổi D1/R2, trạng thái booking hoặc dữ liệu khách hàng.
- Khôi phục: revert các commit lịch ICS và kiểm thử trên nhánh này.
- Tiếp theo: mở PR, chạy Quality và Local integration; xác minh hiển thị file ICS trên iOS/Calendar thật khi có thiết bị QA. Không coi file sinh ra là xác nhận lịch đã đồng bộ; khách hàng vẫn cần kiểm tra trạng thái mới nhất.


## 21/12/2026 — 19:04 (UTC+7), P5/P7 — Gấp dòng iCalendar theo giới hạn UTF-8

- Phạm vi: xử lý nhận xét Codex trên PR #43: dòng DESCRIPTION tiếng Việt dài vượt khuyến nghị 75 octet của RFC 5545 §3.1.
- Trạng thái trước: nhánh feat/p5-infiniti-care-calendar-vi-20261221; mã lịch xuất trực tiếp từng dòng, chưa gấp dòng đa byte; test chỉ tìm chuỗi nguyên dòng.
- Thay đổi mã: lib/booking-calendar.mjs thêm foldIcsLine(), đếm octet bằng TextEncoder, chỉ ngắt tại ranh giới code point và thêm dấu cách đầu dòng continuation theo iCalendar. Toàn bộ dòng VCALENDAR được gấp trước khi nối CRLF.
- Kiểm thử: scripts/verify-booking-calendar.mjs kiểm tra giới hạn 75 octet cho từng dòng vật lý, nội dung sau khi bỏ continuation, continuation có dấu cách và chuỗi tiếng Việt dài.
- Commit: helper 3c64591b1d93151d0adef0d104529f33bdbffec8; test 0409e324134af4f471f553ed37b62b6d5e2bcb66; sửa escape mã/test a308f6730af9f2bcb0fd045c678981491e4df86a và 5ac01dba61f4dbe39357da3fb66bdbcf2fbade80.
- SHA nền: blob helper 3ad2015a4c748b8f6112de04f3e935e89c907f4c; blob test 5ea709130f84b69a5ecb594578dc88fc068c7b26. Đây là blob SHA, không phải commit SHA.
- Kiểm thử đã chạy: chưa chạy Node trực tiếp trong checkout; CI trên head mới là bước xác minh tiếp theo. Không tuyên bố test đạt trước khi có log thực tế.
- Chưa làm: chưa kiểm tra import trên Apple Calendar/iOS thật; chưa thay đổi booking/D1/R2; chưa merge, deploy hoặc phát hành.
- Rollback: revert các commit sửa lib/booking-calendar.mjs và scripts/verify-booking-calendar.mjs trên nhánh PR #43; không cần phục hồi dữ liệu.
- Tiếp theo: chạy node scripts/verify-booking-calendar.mjs, TypeScript và CI trên head mới; xử lý nhận xét còn lại nếu phát hiện lỗi. Giữ PR chưa merge cho đến khi review và CI bắt buộc đạt.

## 21/12/2026 — 21:30 (UTC+7), P5/P6/P7 — Chặn chèn dòng iCalendar

- **Mục tiêu:** tiếp tục hoàn thiện Infiniti Care; ngăn dữ liệu có CR/LF tạo thêm thuộc tính hoặc sự kiện giả trong tệp .ics.
- **Trạng thái trước:** PR #43, nhánh `feat/p5-infiniti-care-calendar-vi-20261221`, head trước lượt `745e8b3c2134012f5e8cafb34ef8ec69e80b7316`; hàm foldIcsLine() gấp dòng UTF-8 nhưng chưa từ chối CR/LF đầu vào.
- **Thay đổi mã:** lib/booking-calendar.mjs từ chối giá trị không phải chuỗi và chuỗi chứa CR/LF bằng TypeError; bookingCalendar() kiểm tra kiểu id/date trước khi tạo lịch. Không thay đổi dữ liệu lịch hẹn hoặc API lưu trữ.
- **Kiểm thử:** scripts/verify-booking-calendar.mjs thêm ca CRLF injection, LF injection và kiểu dữ liệu không hợp lệ. Đã chạy Node trực tiếp trên bản sao đúng nội dung hai tệp ở môi trường tạm: **17 kiểm tra đạt** (node scripts/verify-booking-calendar.mjs). Chưa chạy trong checkout đầy đủ hoặc CI.
- **Commit:** mã e64d6caf9bac548f7d282e3822c23f32b5cc8ba3; kiểm thử 745e8b3c2134012f5e8cafb34ef8ec69e80b7316; cập nhật bàn giao được ghi nối tiếp trong commit này.
- **Tệp:** lib/booking-calendar.mjs, scripts/verify-booking-calendar.mjs, docs/agent-handoff.md.
- **Chưa làm:** chưa chạy TypeScript, build, toàn bộ test, CI, nhập thử trên Apple Calendar/iOS thật; chưa merge/release/deploy.
- **Lỗi cụ thể được chặn:** chuỗi chứa CRLF hoặc LF có thể làm phát sinh dòng thuộc tính ICS mới nếu đi vào hàm gấp dòng. Bản vá từ chối đầu vào thay vì cố sửa/escape ngầm.
- **Rollback:** revert hai commit mã và kiểm thử trên nhánh PR #43; không cần migration/backup dữ liệu vì chỉ thay đổi hàm tạo nội dung.
- **Việc tiếp theo P0–P8:** P0 xác định workflow deploy thực tế và deployed SHA; P1 xác minh Checkout PR #39; P2 kiểm tra responsive/accessibility; P3 đối chiếu dashboard; P4 kiểm tra staging D1/R2; P5 hoàn thiện vòng đời lịch hẹn; P6 rà soát SEO/bảo mật; P7 chạy E2E/Chromium/WebKit; P8 backup/rollback và gate phát hành.

## 21/12/2026 — 22:00, P5 · Gia cố đầu vào lịch iCalendar

- Mục tiêu: tiếp tục PR #43, củng cố hợp đồng đầu vào cho xuất lịch Infiniti Care; không chờ nghiệm thu tổng thể mới phát triển.
- Trạng thái trước: PR #43 mở, base main tại SHA 10c86b256e2f28ad98be77a15981dc419a3b0ff9; head trước lượt này 8845209c6d4185ab02495ada64945524cba965e2. GitHub trả mergeable=false ở lần truy vấn cuối; chưa xác định nguyên nhân xung đột. Không merge.
- Thay đổi mã:
  - lib/booking-calendar.mjs: từ chối booking dạng mảng và yêu cầu id/date/slot/status là thuộc tính sở hữu trực tiếp; không chấp nhận dữ liệu giả dạng chỉ kế thừa prototype.
  - scripts/verify-booking-calendar.mjs: thêm 2 hồi quy cho booking kế thừa thuộc tính và mảng giả dạng booking; đồng bộ thông báo số lượng thành 19.
- Commit lượt này:
  - Mã: https://github.com/infiniti-money/website/commit/ccb647d3986a71c156fcfdf4cd00c9603c50da41
  - Kiểm thử: https://github.com/infiniti-money/website/commit/8845209c6d4185ab02495ada64945524cba965e2
  - Đồng bộ số lượng test: https://github.com/infiniti-money/website/commit/ff9da0c722ca02d06890db91bf985565ec69101f
- Kiểm thử: lượt trước đã chạy 17 kiểm tra ICS trên bản sao chính xác hai tệp và đạt. Hai assertion mới chưa được chạy trong lượt này; chưa chạy build, TypeScript, lint, Chromium/WebKit, CI mới hoặc Apple Calendar/iOS thật. Không lấy kết quả cũ làm bằng chứng cho head mới.
- Trạng thái sau: PR #43 vẫn mở; head mã/test gần nhất trước cập nhật nhật ký là ff9da0c722ca02d06890db91bf985565ec69101f. Chưa merge, release hoặc deploy. Không thay đổi D1/R2, dữ liệu lịch thật, thanh toán hoặc production.
- Blocker: GitHub báo mergeable=false; cần đồng bộ với main và xử lý conflict trên nhánh phát triển trước khi xem xét merge. CI trên head mới chưa có bằng chứng.
- Khôi phục: revert lần lượt các commit ff9da0c, 8845209, ccb647d trên nhánh PR #43; không tác động dữ liệu.
- Việc tiếp theo: kiểm tra diff/conflict với main, chạy node scripts/verify-booking-calendar.mjs trên checkout đầy đủ, xử lý CI head mới; tiếp tục P1 Checkout PR #39 hoặc P3 quản trị ở nhánh độc lập nếu P5 bị chặn.


## 21/12/2026 — 22:31 (UTC+7), P5/P7/P8 — Xác minh PR #43 trên head mới

- Mục tiêu: xác định trạng thái thực tế PR #43, kiểm tra đúng head mới nhất và cập nhật điều kiện tích hợp; không merge/deploy khi chưa đủ gate production.
- Trạng thái trước: nhánh `feat/p5-infiniti-care-calendar-vi-20261221`, SHA gần nhất đã xác minh `dd1b6e6ee5e90552ff85740bb1a1561d38cdcfa7`; main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. So sánh main...nhánh: ahead 16, behind 0. PR #43 vẫn mở, không draft.
- Bằng chứng CI đúng head `dd1b6e6ee5e90552ff85740bb1a1561d38cdcfa7`:
  - Quality checks: [run 50828029384](https://github.com/infiniti-money/website/actions/runs/50828029384) — success; TypeScript, các bộ kiểm thử liên quan, kiểm thử lịch hẹn và build.
  - Log bước `node scripts/verify-booking-calendar.mjs`: **19 kiểm tra xuất lịch ICS đạt**.
  - Local integration checks: [run 50828029191](https://github.com/infiniti-money/website/actions/runs/50828029191) — success; commerce, D1/R2 local, SEO và Chromium 390/1440.
- Review: Codex hoàn tất review trên commit mã `4840d8c0f69a4edf01b1f1572e7cbd63bc2ecdc3`, không tìm thấy vấn đề lớn; head `dd1b6e6` chỉ thêm tài liệu bàn giao sau commit mã đã review. Thread P2 cũ trên `lib/booking-calendar.mjs` được đánh dấu outdated; bản sửa gấp UTF-8 đã có trong mã. Chưa xác minh thao tác import bằng Apple Calendar/iOS thật.
- Kết luận trạng thái: P5 không còn bị chặn bởi CI hoặc test ICS; nhánh không bị behind main. Giữ PR mở để chờ điều kiện tích hợp/release phù hợp. Không tuyên bố đã merge hay production-ready chỉ dựa vào CI local.
- Gate còn thiếu trước merge nếu merge kích hoạt production: xác định deployed SHA và workflow deploy thực tế; production smoke; bằng chứng backup/restore và rollback an toàn; kiểm tra thủ công import ICS trên thiết bị lịch khi có QA. Không bypass branch protection.
- Tệp mã/test trong PR: `lib/booking-calendar.mjs`, `scripts/verify-booking-calendar.mjs`; tệp nhật ký: `docs/agent-handoff.md`.
- Rollback: PR chưa merge nên có thể đóng nhánh nếu cần; nếu đã tích hợp về sau thì revert commit sửa lịch và test tương ứng. Không cần migration/khôi phục dữ liệu; không thay đổi D1/R2 production hoặc dữ liệu booking.
- Việc tiếp theo: tiếp tục P0 xác minh deployed SHA/production smoke và P8 backup/rollback; phát triển độc lập P1 Checkout PR #39 hoặc nhóm quản trị khi cần, không chờ gate production để viết mã.
