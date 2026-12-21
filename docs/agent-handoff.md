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


## 14/12/2026 — 20:00, P1/P7
- PR #39, nhánh fix/p1-checkout-replay-overflow, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9. Commit 149697973401baab272990813f66d6317f003f36 (lib/checkout-replay.mjs): từ chối tổng số lượng vượt số nguyên an toàn; c9dde0243f160ab11adb023693405b41a5d3c42e (scripts/verify-checkout-replay.mjs): thêm 3 ca hồi quy.
- Đọc AGENTS.md, roadmap, PR #35–38 và workflow production smoke. Chọn checkout độc lập, không sửa các nhánh đang mở. Chưa chạy Node/build/E2E hoặc CI mới; chưa xác minh production SHA, backup/rollback hoặc smoke mới. Giữ draft.
- Tiếp theo: chạy node scripts/verify-checkout-replay.mjs, kiểm CI đúng head, rà giới hạn số lượng ở API checkout; xác minh production smoke chỉ đọc. Rollback: revert hai commit trên nhánh hoặc đóng PR chưa merge; không tác động D1/R2.


## 15/12/2026 — 04:00, P1/P7 (giờ Việt Nam)
- PR #39, nhánh fix/p1-checkout-replay-overflow, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa d0f20ab43b1f53297dd2cedf861e2268a9bcd7a1. Đọc AGENTS.md, bàn giao và danh sách PR mở #35–39.
- Commit e1b0bd60615ba6b82ab68a28e77905b1a667638e: lib/checkout-replay.mjs từ chối giỏ rỗng, ID rỗng/toàn khoảng trắng, phần tử null và thông tin khách hàng sai kiểu; tránh coi hai dữ liệu thiếu trường là cùng yêu cầu.
- Commit bbab096117e7accb64ef68410487c198ad5f4594: scripts/verify-checkout-replay.mjs thêm 7 ca hồi quy, tổng 17 ca. Đã đọc lại hai tệp sau ghi; chưa chạy Node, build, E2E hay CI head mới. Chưa xác minh giới hạn số lượng tại API, cấu hình deploy, smoke production hoặc backup. Không merge/deploy.
- Chọn tiếp tục PR #39 để tránh trùng phạm vi; giữ nguyên mã lỗi kỹ thuật hiện có. Tiếp theo chạy bộ kiểm thử Node, xác minh CI và hợp đồng API, chuyển P2/P3 nếu bị chặn. Khôi phục bằng revert các commit mới trên nhánh; không tác động D1/R2.
- Liên kết: https://github.com/infiniti-money/website/pull/39 ; https://github.com/infiniti-money/website/actions .


## 15/12/2026 — 06:05 (giờ Việt Nam), P1/P7
- PR #39, nhánh fix/p1-checkout-replay-overflow, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 60b31ce7f6637cae9c4d13df75e865db196bd7b7. Đọc AGENTS.md, roadmap, package.json và bàn giao.
- 57e4ee9949da5146989aee599495cca1d822f00a: lib/checkout-replay.mjs từ chối phương thức thanh toán thiếu, rỗng hoặc sai kiểu; không giới hạn danh sách phương thức khi chưa xác minh hợp đồng API. 95441fad7cd58c944efa3f4ca15b3dc64cff44d6: scripts/verify-checkout-replay.mjs thêm 5 ca hồi quy.
- Kiểm thử nhanh: 6 ca riêng và 22 ca bộ hồi quy đạt trong môi trường JavaScript với hàm assert thay thế; chưa chạy Node nguyên bản, build, E2E hoặc CI mới. app/api/checkout/route.ts trả HTTP 404 khi đọc GitHub; chưa xác định đường dẫn API đúng. Chưa xác minh smoke production, backup, review hoặc cấu hình triển khai. Không merge/deploy.
- Tiếp theo: xác định đường dẫn API thực tế, kiểm CI đúng head và chọn P2/P3 độc lập. Khôi phục bằng revert hai commit mã/test trên nhánh, không tác động dữ liệu. https://github.com/infiniti-money/website/pull/39 ; https://github.com/infiniti-money/website/actions .


## 15/12/2026 — 19:57 (UTC+7), P1/P7
- PR #39, nhánh fix/p1-checkout-replay-overflow, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 481c80b10bd67bc3b8c04af82a8a90793880fc82. Đọc AGENTS.md, roadmap, bàn giao, mã và kiểm thử.
- Bổ sung lịch sử lượt trước: 481c80b10bd67bc3b8c04af82a8a90793880fc82 từ chối trường khách hàng rỗng/toàn khoảng trắng. Lượt này 5beea0840c5f3c82c9dc6beaeb1f72caaf45d11a (lib/checkout-replay.mjs) yêu cầu trường thuộc chính đối tượng, tránh đối chiếu thuộc tính kế thừa; 4c494764b3df4f995c798dc8eac01c370e5910e5 (scripts/verify-checkout-replay.mjs) thêm 8 ca hồi quy.
- Kiểm thử JavaScript với assert thay thế: 30/30 đạt; chưa chạy Node nguyên bản, build, E2E, CI mới. Chưa xác minh hợp đồng API, cấu hình deploy, smoke, backup/rollback production; giữ draft, không merge/deploy. Chọn tiếp tục PR hiện hữu để tránh trùng phạm vi.
- Khôi phục: revert hai commit mã/test trên nhánh; không tác động D1/R2. Tiếp theo xác minh API và CI, chuyển P0/P3. https://github.com/infiniti-money/website/pull/39 ; https://github.com/infiniti-money/website/actions .


## 15/12/2026 — 21:00 (UTC+7), P1/P7
- PR #39, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 63f883e92cd7eb6e6e18229a4ace270fbc71e5d7, nhánh fix/p1-checkout-replay-overflow. Đọc AGENTS.md, roadmap, bàn giao, package.json và mã/test.
- fd496e0e0a90fca5c3ee1cfee41dc3a7913d9a73: lib/checkout-replay.mjs từ chối dòng giỏ hàng dạng mảng hoặc có ID/số lượng kế thừa; 20bf83a3d6436498dddc10c2f826c306100c2784: scripts/verify-checkout-replay.mjs thêm 5 ca, gồm đối tượng không có prototype hợp lệ. Đã đọc lại hai blob sau ghi; chưa chạy Node, CI, build, E2E.
- Chọn tiếp tục PR hiện hữu để tránh trùng phạm vi; chưa xác minh API thực tế, issue, cấu hình deploy, smoke hoặc backup/rollback. Chưa làm P0/P3 và CHANGELOG. Giữ draft, không merge/deploy. Khôi phục bằng revert hai commit mã/test trên nhánh; không tác động D1/R2. Tiếp theo chạy bộ Node và chuyển P0/P3. https://github.com/infiniti-money/website/pull/39 ; https://github.com/infiniti-money/website/actions .


## 17/12/2026 — 20:01 (UTC+7), P1/P7
- PR #39, nhánh fix/p1-checkout-replay-overflow, base 10c86b256e2f28ad98be77a15981dc419a3b0ff9, head trước sửa 6f5c4c42be2c5921088549e4773209bae75982bd. Đọc AGENTS.md, roadmap, bàn giao, mã và test.
- f59eab737faca613330bea20d76307f55be8e04d: lib/checkout-replay.mjs chặn tràn tổng số lượng toàn giỏ, kể cả giữa các ID khác nhau. bbe881768378bc5466458eadc669afa6b3010a4c: scripts/verify-checkout-replay.mjs bổ sung hai ca biên. Kiểm thử JavaScript với assert thay thế: 41/41 đạt; chưa chạy Node nguyên bản, CI, build, E2E.
- Giữ draft; chưa xác minh API, issue, cấu hình deploy, smoke, backup/rollback production, CHANGELOG. Không merge/deploy. Khôi phục bằng revert commit mã/test trên nhánh. Tiếp theo kiểm CI và chuyển P0/P2. https://github.com/infiniti-money/website/pull/39 ; https://github.com/infiniti-money/website/actions .


## 21/12/2026 — 11:00 (UTC+7), P1/P7

- Tiếp tục PR #39, nhánh `fix/p1-checkout-replay-overflow`; base main theo PR là `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Head nền trước thay đổi: `b598ea7cd556c0a1a43b17bcaad289b1df578cd1`.
- Lý do: bộ đối chiếu checkout trước đó chấp nhận ID sản phẩm có khoảng trắng ở đầu/cuối. Nếu tầng khác chuẩn hóa ID, các chuỗi như `"a"` và `" a "` có thể đại diện cùng sản phẩm nhưng được tính thành hai khóa khác nhau; từ chối ID có khoảng trắng biên thay vì âm thầm sửa dữ liệu.
- Commit `9a3157589a75f1c65e727b19fb3b3b76e214eed1`: sửa `lib/checkout-replay.mjs`, từ chối ID rỗng hoặc có khoảng trắng biên. Commit `a563c3304c2a314f6b59857513d5376c066b4502`: `scripts/verify-checkout-replay.mjs`, bổ sung 6 assertion cho ba dạng ID có khoảng trắng; tổng bộ kiểm thử dự kiến 44 ca.
- Kiểm tra nhanh thực tế trong Node bằng bản sao mã nguồn: 4 nhóm assertion mục tiêu đạt (ID chuẩn, ba dạng ID có khoảng trắng và tổng số lượng an toàn). Chưa chạy trực tiếp toàn bộ `node scripts/verify-checkout-replay.mjs`, TypeScript, build, E2E hoặc CI trên head mới.
- PR #39: https://github.com/infiniti-money/website/pull/39 ; CI: https://github.com/infiniti-money/website/actions .
- Trạng thái sau: mã và kiểm thử đã commit trên nhánh PR; chưa merge, chưa deploy, chưa phát hành. Chưa xác minh smoke production, SHA đang chạy, backup hoặc rollback production.
- Khôi phục: revert hai commit `9a3157589a75f1c65e727b19fb3b3b76e214eed1` và `a563c3304c2a314f6b59857513d5376c066b4502` trên nhánh PR; không tác động D1/R2.
- Tiếp theo: chạy bộ Node nguyên bản, xác minh CI đúng head SHA, rà soát đường đi ID sản phẩm từ API tới lưu trữ; tiếp tục P0/P3 độc lập nếu CI hoặc route bị chặn. Không merge/deploy khi thiếu gate bắt buộc.


## 21/12/2026 — 11:04 (UTC+7), bổ sung kết quả kiểm thử P1/P7

- Chạy Node trực tiếp trên bản sao nội dung đã đối chiếu với hai tệp của nhánh PR #39: `node /tmp/website-p1-check/verify-checkout-replay.mjs`.
- Kết quả thực tế: `44 ca kiểm thử đối chiếu checkout đạt`. Bộ kiểm thử gồm các trường hợp replay hợp lệ, dữ liệu thiếu/sai kiểu, thuộc tính kế thừa, tổng số lượng vượt `Number.MAX_SAFE_INTEGER` và ID có khoảng trắng đầu/cuối.
- Đây là kiểm thử Node trên bản sao mã nguồn trong thư mục tạm, không phải chạy trực tiếp bằng pnpm trong checkout repository; chưa chạy TypeScript, build, E2E hoặc CI. Không dùng kết quả này thay thế gate CI của PR.
- GitHub cập nhật trạng thái PR #39: `mergeable=true`, vẫn Draft và chưa merge. Truy vấn workflow runs theo head SHA hiện trả danh sách rỗng; chưa có bằng chứng CI mới chạy trên head `b641c200637a6e2dfe9e37120416885b76ab30fa`.


## 21/12/2026 — 20:58 (UTC+7), P1/P7
- Tiếp tục PR #39 trên nhánh `fix/p1-checkout-replay-overflow`; SHA nền đã xác minh trước lượt: `d5056136f548b8e53e8c369bf8b7ce9cc50bd246`. PR mở, base `main`, GitHub báo `mergeable=true`.
- Phát hiện hợp đồng replay đã từ chối phương thức thanh toán rỗng/sai kiểu nhưng vẫn chấp nhận chuỗi có khoảng trắng biên, ví dụ `" cod "`. Vì ID sản phẩm đã áp dụng quy tắc từ chối khoảng trắng biên, phương thức thanh toán cũng cần quy tắc nhất quán để tránh dữ liệu không chuẩn hóa đi qua đối chiếu.
- Sửa `lib/checkout-replay.mjs`: yêu cầu `request.method.trim() === request.method`, giữ nguyên so sánh chính xác với `order.method`; không tự trim/chuẩn hóa dữ liệu.
- Sửa `scripts/verify-checkout-replay.mjs`: thêm 5 ca hồi quy cho `" cod"`, `"cod "`, `" cod "`, `" payos"`, `"payos "`. Tổng dự kiến 49 ca.
- Commit mã và test được tạo trực tiếp trên nhánh PR; xem lịch sử Git của PR #39 để lấy SHA chính xác. Chưa chạy Node nguyên bản trên checkout hoặc CI của SHA mới trong lượt này.
- Chưa chạy TypeScript, lint, build, E2E; chưa xác minh production smoke, deployed SHA, backup/rollback production. Không merge, release hoặc deploy; không thay đổi D1/R2 production.
- Khôi phục: revert hai commit mới nhất của lượt này trên nhánh PR #39; không tác động dữ liệu.
- Tiếp theo: chạy `node scripts/verify-checkout-replay.mjs`, kiểm tra Quality/Local integration trên head mới, rà hợp đồng phương thức thanh toán tại route checkout; tiếp tục P0 smoke độc lập khi có bằng chứng về cấu hình deploy.


### Đính chính kiểm thử phương thức thanh toán — 21/12/2026 (UTC+7)
- Rà soát lại fixture vừa thêm: bản đầu so sánh phương thức đã trim ở order với chuỗi có khoảng trắng ở request, nên phép so sánh cũ cũng từ chối và chưa chứng minh được điều kiện trim mới.
- Đã sửa fixture để cả `order.method` và `request.method` cùng chứa chính chuỗi có khoảng trắng biên; kiểm thử sẽ xác nhận trực tiếp quy tắc từ chối mới. Đây là sửa chất lượng kiểm thử, không thay đổi thêm mã nghiệp vụ.
- Commit kiểm thử sửa fixture: `c7895e960766e7fe2c80f4bfa01ae7d48ee26c13`. Chưa chạy Node nguyên bản trong môi trường repo; cần chạy bộ 49 ca và CI trên head mới.


## 21/12/2026 — 22:55 (UTC+7), P0–P8 — Xác minh production và mở rộng kiểm thử checkout

- Phạm vi: P0 deployed SHA/production smoke; P1 checkout replay; lập trạng thái P2–P8 theo bằng chứng repo. Không merge, release hoặc thay đổi production.
- P0 — PR #32:
  - PR #32 đã merge vào main tại commit `d6c814cda54390ee262a8c0de7bb1990723a59d4`.
  - [Production smoke run 47157626371](https://github.com/infiniti-money/website/actions/runs/47157626371), chạy đúng commit merge #32, thất bại **4/17**. Bảy route trả 404; các API private trả 401 nhưng thiếu Cache-Control phù hợp; `/api/bookings` cũng 404. Log đã xác minh các route: `/san-pham`, `/dich-vu`, `/lich-ky-thuat`, `/manifest.webmanifest`, `/service-worker.js`, `/api/catalog/page?page=1`, `/api/bookings`.
  - [Smoke run 50740539709](https://github.com/infiniti-money/website/actions/runs/50740539709), chạy 21/12 trên nhánh P0 diagnostics, vẫn thất bại **4/17**; các route lỗi và Cache Policy không thay đổi. Log ghi `server=cloudflare`, phản hồi 401 không có `Cache-Control`; không được sửa smoke để hợp thức hóa.
  - Workflow `.github/workflows/production-smoke.yml` gọi `scripts/smoke-production.mjs` với origin `https://infiniti-seller.supertulip11.chatgpt.site/`; smoke là GET chỉ đọc, không đăng nhập và không chứng minh deployed SHA.
  - Metadata GitHub PR #32 xác nhận merge SHA trên. GitHub Deployments API trả mảng rỗng; ProductOS `list_projects` trả “There are no projects you can open in the granted organization(s).” Vì vậy **chưa thể xác minh deployed SHA hoặc lấy deployment events từ nhà cung cấp**. Không suy diễn SHA production bằng SHA merge PR #32.
  - Bằng chứng fetch public: trang chủ, `/bai-viet`, robots và sitemap đọc được; một số endpoint bị bot block khi truy vấn ngoài runner. Không coi bot-block là bằng chứng HTTP lỗi. Bằng chứng status chính thức dùng log workflow smoke nêu trên.
- P1 — PR #39:
  - Nhánh `fix/p1-checkout-replay-overflow`, SHA nền `9505b7c3d7f7d83466a6ca586e153813248e3774`, main base `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; nhánh ahead 31, behind 0 trước commit lượt này.
  - [Quality checks #285](https://github.com/infiniti-money/website/actions/runs/50816857533): success; log xác nhận 49 ca replay đạt, TypeScript và build.
  - [Local integration #223](https://github.com/infiniti-money/website/actions/runs/50816857549): success; 18 ca commerce, 12 linked payment/content, SEO và Chromium 390/1440; checkout cùng request key chỉ tạo một đơn, cạnh tranh tồn kho không bán vượt và không hoàn tồn trùng.
  - Commit mới `add5d55c2fd2210b51ff20039aceaf86848533fe`: mở rộng `scripts/verify-checkout-replay.mjs` từ 49 lên 58 ca, thêm số lượng 0/âm/phân số/ngoài MAX_SAFE_INTEGER/Infinity/NaN, exponent JSON `1e309`, và dữ liệu items không phải mảng. Chỉ thay đổi kiểm thử, không thay đổi nghiệp vụ hay dữ liệu.
  - Chưa có CI trả về cho SHA mới `add5d55`; chưa chạy Node nguyên bản vì container không phân giải được `github.com` (`Could not resolve host: github.com`). Chờ CI của GitHub làm bằng chứng trên commit mới.
- P2: CSS Liquid Glass và test Chromium 390/1440 đã có coverage local integration; còn rà soát trực quan, keyboard, contrast, forced-colors, reduced-motion và WebKit.
- P3: workflow Quality có kiểm thử full dataset report, admin pagination, customer pagination; local integration có scoped admin dashboard và pagination. Còn đối chiếu số liệu với bộ dữ liệu staging và rà soát thao tác quản trị toàn luồng.
- P4: D1/R2 chỉ có test local/staged query plan, fixture và upload/retrieval trong CI. Chưa có bằng chứng backup/restore hoặc kiểm thử staging D1/R2 có môi trường độc lập; không chạy DDL production.
- P5: PR #43 đang mở; CI #291 và #229 đạt trên mã đã kiểm tra, 19/19 ICS. Chưa kiểm import Apple Calendar/iOS thật.
- P6: có các kiểm thử payment security, no-store, SEO, sitemap, robots, structured data; còn audit bảo mật và hiệu năng thực tế/Lighthouse.
- P7: Chromium local 390/1440 đạt trong CI #223; WebKit/Safari chưa có bằng chứng. Không khẳng định E2E WebKit đạt.
- P8: Quality chạy `verify-backup-restore.mjs` và báo 5 rehearsal checks đạt với fixture SQLite; đây không phải backup/restore production D1/R2. Chưa chứng minh rollback production.
- Tệp thay đổi lượt này: `scripts/verify-checkout-replay.mjs`, `docs/agent-handoff.md`.
- Khôi phục: revert commit `add5d55c2fd2210b51ff20039aceaf86848533fe` trên nhánh PR #39; không cần migration, không thay đổi dữ liệu.
- Việc tiếp theo: lấy CI cho SHA mới, cập nhật PR #39 nếu 58 ca đạt; tiếp tục P0 truy tìm quyền read-only deployment provider hoặc xác minh thủ công dashboard đã được cấp quyền; xử lý các route production 404 và Cache-Control bằng code đúng contract trên nhánh riêng. Tiếp tục P2/P3/P4/P5/P6/P7/P8 độc lập, không merge/deploy production trước khi smoke, deployed SHA, backup/restore và rollback có bằng chứng.


### Bổ sung kết quả CI P1 — 21/12/2026 (UTC+7)

- Sau commit kiểm thử `add5d55c2fd2210b51ff20039aceaf86848533fe` và commit bàn giao `9c12ae535e09e7fb57887446d8f7ee4f70d7a702`, GitHub chạy lại hai workflow:
  - [Quality checks #294](https://github.com/infiniti-money/website/actions/runs/50836020125): **success**. Log ghi `58 ca kiểm thử đối chiếu checkout đạt`; TypeScript và `pnpm build` đạt.
  - [Local integration #232](https://github.com/infiniti-money/website/actions/runs/50836020057): **success**. 18 commerce checks, 12 linked-payment/content checks, 7 service article checks, 8 regional SEO checks; Chromium checkout/admin/dashboard ở 390px và 1440px đạt.
- Chạy test trực tiếp trong checkout bằng container không thành công do lỗi mạng: `Could not resolve host: github.com`. Dùng CI GitHub đúng SHA làm bằng chứng thay thế; không tuyên bố đã chạy local.
- PR #39 vẫn mở, không merge/deploy. Production smoke và deployed SHA vẫn là blocker P0 độc lập.
