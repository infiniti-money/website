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


## 22/12/2026 — 00:01 (UTC+7), P2/P7 — Bổ sung liên kết bỏ qua điều hướng cho cửa hàng

- Mục tiêu: giúp người dùng bàn phím và công nghệ hỗ trợ bỏ qua cụm điều hướng/tiện ích đầu trang để chuyển thẳng tới nội dung cửa hàng.
- Trạng thái trước: main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`; trang cửa hàng chưa có skip link và đích focus ổn định cho liên kết này.
- Nhánh: `feat/p2-skip-link-accessibility-20261222`, tạo trực tiếp từ main tại SHA nền nêu trên.
- Tệp thay đổi: `components/shop/storefront.tsx`, `docs/agent-handoff.md`.
- Thực hiện: thêm liên kết “Bỏ qua điều hướng và đến nội dung chính”, chỉ hiện khi nhận focus bàn phím; gắn `id="main-content"` và `tabIndex={-1}` vào landmark `main` để trình duyệt có thể chuyển focus tới nội dung.
- Lý do: giảm thao tác lặp qua menu/tiện ích đầu trang, không thay đổi luồng bán hàng, dữ liệu, API hoặc CSS toàn cục đang được PR #46 chỉnh sửa.
- Kiểm tra trong lượt: xác minh tệp và điểm chèn từ nội dung main; rà soát patch theo cấu trúc JSX. Chưa chạy Node, TypeScript, lint, build, Chromium/WebKit hoặc CI trên commit mới.
- Chưa làm: kiểm tra focus thực tế bằng bàn phím/VoiceOver/NVDA; chưa merge, deploy hoặc release. Không thay đổi D1/R2, secrets hay dữ liệu production.
- Khôi phục: revert commit của nhánh PR này hoặc đóng PR chưa merge; chỉ hoàn tác một tệp giao diện, không cần migration/backup dữ liệu.
- Tiếp theo: chạy Quality/Local Integration trên head mới; kiểm tra Tab/Enter, focus đích, viewport 390/1440 và xác nhận không che nội dung khi zoom.

## 22/12/2026 — 00:59 (UTC+7), P2/P7 — Kiểm thử skip link bằng bàn phím

- Trạng thái trước: PR #56 mở Draft; head `dc13431bd138846b909e329c17dfd422194d6340`; main nền `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- Nhánh: `feat/p2-skip-link-accessibility-20261222`.
- Tệp thay đổi: `scripts/verify-browser.mjs`, `docs/agent-handoff.md`.
- Mã thực tế: bổ sung kịch bản Chromium ở viewport 390px và 1440px: nhấn Tab đầu tiên phải focus skip link, liên kết phải hiển thị khi focus, nhấn Enter phải chuyển focus tới `#main-content`, và đích có `tabIndex="-1"`.
- Lý do: kiểm tra hành vi bàn phím thực tế, thay vì chỉ dựa vào rà soát JSX/CSS; test chạy trong preview loopback và không gọi production.
- Kiểm tra CI quan sát được trên SHA trước khi thêm test: Quality checks #340 thành công; Local integration #278 thất bại ở bước `Install isolated Chromium test runner`, trước khi chạy integration. Build thành công; nguyên nhân lỗi cài runner chưa được xác minh từ log trong lượt này.
- Chưa chạy: test mới chưa có CI trên SHA cập nhật; chưa chạy TypeScript/lint/WebKit hoặc kiểm tra VoiceOver/NVDA. Chưa merge, deploy hoặc release.
- Khôi phục: revert commit cập nhật `scripts/verify-browser.mjs` và mục nhật ký này trên nhánh PR #56; không tác động mã ứng dụng, D1/R2 hoặc production.
- Tiếp theo: xác minh CI đúng head mới; điều tra riêng bước cài Chromium runner nếu lỗi tái diễn; giữ P0 production smoke và PR #39 làm blocker ưu tiên, không suy diễn deployed SHA.

### Bổ sung bằng chứng CI — 22/12/2026, 01:00 (UTC+7)

- Đã đọc log job `156955139687` của Local integration #278: bước `Install isolated Chromium test runner` bị timeout sau 10 phút trong lúc cài các gói hệ thống qua APT; không phải lỗi assertion của ứng dụng. Dòng lỗi nguyên văn: `The action 'Install isolated Chromium test runner' has timed out after 10 minutes.`
- Build trong job đó đã thành công; bước chạy integration bị skip do bước cài runner timeout. Không có ảnh hoặc log preview được tạo.
- Hướng xử lý: không sửa test để né lỗi; giữ nguyên bằng chứng, chạy lại trên head mới nếu CI có thể thực hiện. Nếu timeout lặp lại, tối ưu cache/cài đặt runner ở workflow riêng, không tăng chi phí hoặc thêm dịch vụ.


## 22/12/2026 — 01:55 (UTC+7), P2/P7

- Mục tiêu: hoàn thiện khả năng tiếp cận của liên kết bỏ qua điều hướng; khi Enter chuyển focus tới `#main-content`, landmark phải có focus indicator nhìn thấy được. Không thay đổi nghiệp vụ hoặc dữ liệu.
- Trạng thái trước: PR #56 mở dạng draft; head đã ghi nhận trước lượt này `579926a6264a82c92a15892a0b3cf50f1fc61b7e`. Trạng thái sau: bổ sung style focus rõ ràng cho landmark và assertion kiểm thử Chromium.
- Nhánh: `feat/p2-skip-link-accessibility-20261222`. SHA nền của phần chỉnh sửa: `579926a6264a82c92a15892a0b3cf50f1fc61b7e`. Commit mã: [`828c4a0`](https://github.com/infiniti-money/website/commit/828c4a0456e7e22fca9f555106e17f4b2d0f1c58). Commit kiểm thử: [`2eac285`](https://github.com/infiniti-money/website/commit/2eac28548ce7bc6e22eb29a17910c17a765d6c8a). PR: [#56](https://github.com/infiniti-money/website/pull/56).
- Tệp: `components/shop/storefront.tsx` (thêm focus outline 2px/offset 4px/blue-600 cho main); `scripts/verify-browser.mjs` (xác minh computed outline sau khi skip link chuyển focus); `docs/agent-handoff.md` (mục lịch sử này).
- Lý do: focus chương trình tới landmark không được để người dùng bàn phím mất dấu vị trí hiện tại; kiểm thử cần xác minh cả điều hướng lẫn chỉ báo thị giác.
- Kiểm thử thực tế trong lượt: chưa chạy Playwright/Chromium, TypeScript, lint hoặc build. Đã kiểm tra patch bằng đối chiếu đoạn nguồn và kiểm tra điểm thay thế tồn tại trước khi ghi.
- CI: chưa có kết quả CI cho SHA mới tại thời điểm ghi nhật ký. Không sử dụng kết quả CI của SHA cũ làm bằng chứng.
- Việc chưa làm/blocker: xác minh CI trên head mới; nghiệm thu Chromium 390/1440, WebKit, VoiceOver/NVDA. Production smoke và deployed SHA vẫn là blocker độc lập của P0; chưa merge/deploy/release.
- Lỗi cụ thể: chưa phát sinh lỗi thực thi mới; chưa chạy kiểm thử nên chưa có kết quả pass/fail.
- Khôi phục: revert commit `828c4a0456e7e22fca9f555106e17f4b2d0f1c58` và `2eac28548ce7bc6e22eb29a17910c17a765d6c8a` trên nhánh PR #56; chỉ thay đổi giao diện/kiểm thử, không cần migration hoặc backup dữ liệu.
- Tiếp theo: chạy Quality và Local Integration đúng head; sửa lỗi CI cụ thể. Sau đó tiếp tục P0 xác minh deployment fingerprint, đồng thời xử lý P1 Checkout #39 và P3 quản trị trên nhánh độc lập.


## 22/12/2026 — 03:01 (UTC+7), P2/P7 — Tăng tương phản skip link trong forced colors

- Trạng thái trước: PR #56 mở Draft, nhánh `feat/p2-skip-link-accessibility-20261222`, head `fbd4cb8cf1665af0ee28897774eaf274f834ad55`; main nền `10c86b256e2f28ad98be77a15981dc419a3b0ff9`. Trạng thái sau: bổ sung kiểu riêng cho skip link và kiểm thử Chromium mô phỏng forced-colors.
- Mã thực tế: `components/shop/storefront.tsx` gắn class `shop-skip-link`; `app/globals.css` cung cấp nền Canvas, chữ CanvasText, viền LinkText và outline Highlight khi `forced-colors: active`; `scripts/verify-browser.mjs` kiểm tra liên kết hiển thị, `forced-color-adjust`, border và outline sau Tab.
- Lý do: Tailwind utilities có thể bị hệ điều hành ép màu; kiểu riêng giữ skip link có nền và ranh giới dễ nhận biết trong chế độ tương phản cao.
- Commit mã: `aca8547b510e3c301f5506cc1dc8bf4644b19bbf`; commit CSS: `34e04958125ca41362a0241c2aea66fecbfba83b`; commit kiểm thử: `6cd088d1b54ac50cc75f47e47c8b286d8bc703cf`. PR: [#56](https://github.com/infiniti-money/website/pull/56).
- Kiểm thử thực tế: chưa chạy Playwright, Chromium, TypeScript, lint hoặc build trong lượt này. Kịch bản mới chỉ được thêm vào test runner, chưa có kết quả pass.
- CI quan sát được trên head trước thay đổi `fbd4cb8cf1665af0ee28897774eaf274f834ad55`: [Quality #346](https://github.com/infiniti-money/website/actions/runs/50874773515) success; [Local integration #284](https://github.com/infiniti-money/website/actions/runs/50874773505) failure. Job đã cài thành công Chromium runner và build thành công; bước `Run isolated integration tests` thất bại. Chưa trích xuất được lỗi assertion gốc từ artifact/log trong lượt này; không quy kết cho skip link hoặc sửa test để che lỗi.
- Việc chưa làm/blocker: chạy CI trên head mới; đọc log/artifact của Local integration #284 để xác định assertion; xác minh WebKit/VoiceOver/NVDA. P0 production smoke và P1 Checkout PR #39 vẫn là công việc độc lập; deployed SHA production chưa xác minh. Chưa merge, release hoặc deploy.
- Khôi phục: revert các commit `aca8547b510e3c301f5506cc1dc8bf4644b19bbf`, `34e04958125ca41362a0241c2aea66fecbfba83b` và commit test `6cd088d1b54ac50cc75f47e47c8b286d8bc703cf` trên nhánh PR #56; không cần migration hoặc backup dữ liệu.
- Tiếp theo: kiểm tra log Local integration #284, chạy Quality/Local Integration trên head mới; sửa assertion thực tế nếu lỗi; tiếp tục P0 xác minh deployed SHA và Checkout PR #39. Không merge/deploy trước gate.


## 22/12/2026 — 04:01 (UTC+7), P2/P7 — Tối ưu skip link ở viewport hẹp và mức phóng đại

- Trạng thái trước: PR #56 mở Draft, nhánh `feat/p2-skip-link-accessibility-20261222`, head trước thay đổi `2748cfc25d8e42c5eb0bd29f86234c7ddad1de88`; main nền theo PR #56: `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- Thay đổi mã: `components/shop/storefront.tsx` giới hạn chiều rộng skip link theo `calc(100vw - 2rem)`, cho phép xuống dòng, ngắt từ dài và căn trái khi nhận focus. Mục tiêu tránh liên kết tràn viewport/che nội dung ở màn hình hẹp hoặc khi phóng đại.
- Lý do: bản trước có padding và nội dung dài nhưng không giới hạn chiều rộng; cải thiện khả năng sử dụng ở mobile mà không thay đổi luồng điều hướng.
- Kiểm thử lượt này: đã xác minh thay thế đúng class hiện hữu và ghi file qua GitHub; chưa chạy Chromium, WebKit, TypeScript, lint hoặc build. Không tuyên bố kiểm thử giao diện đã đạt.
- CI: kết quả gần nhất được lưu cho SHA cũ; chưa có kết quả CI xác minh trên commit mới.
- Blocker/việc chưa làm: xác minh CI head mới; kiểm tra 320/390px, zoom 200–400%, forced-colors và WebKit; điều tra Local Integration #284 theo artifact; tiếp tục P0 deployed SHA/production smoke và P1 Checkout #39 ở phạm vi riêng.
- Khôi phục: revert commit thay đổi `components/shop/storefront.tsx` trên nhánh PR #56; không thay đổi API, D1/R2, secrets hoặc dữ liệu.
- Tiếp theo: chạy kiểm thử trình duyệt trên head mới, sửa lỗi cụ thể; tiếp tục các hạng mục P0/P1/P3 độc lập, không merge/deploy khi thiếu gate.


## 22/12/2026 — 05:03 (UTC+7), P2/P7 — Điều khiển menu danh mục bằng bàn phím và công nghệ trợ năng

- Trạng thái trước: PR #56 trên nhánh `feat/p2-skip-link-accessibility-20261222`, head đã xác minh trước lượt `1960f3fca4d90459322c41584d4db6b80390ed95`; Quality checks #349 và Local integration #287 đều success trên SHA này.
- Thay đổi: `components/shop/storefront.tsx` bổ sung `aria-controls="shop-category-popover"` cho nút mở danh mục; gắn ID ổn định, `role="group"` và nhãn tiếng Việt cho vùng danh mục; phím Escape đóng popover, không ảnh hưởng phím tắt Ctrl/Cmd+K.
- Lý do: liên kết điều khiển giữa nút và vùng nội dung giúp công nghệ trợ năng xác định vùng được mở; Escape cung cấp cách đóng menu bằng bàn phím.
- Kiểm thử: đã kiểm tra nội dung nguồn và xác nhận mỗi thay thế khớp đúng một lần trước khi ghi GitHub. Chưa chạy TypeScript, lint, build, Chromium, WebKit hoặc kiểm thử screen reader trên SHA mới.
- CI: hai workflow trước đó đạt trên SHA cũ; kết quả CI của commit mới chưa được xác minh.
- Việc chưa làm/blocker: xác minh CI head mới; kiểm tra hành vi Escape, aria-controls, focus và responsive bằng Chromium/WebKit; tiếp tục điều tra P0 deployed SHA/404/401 và Checkout PR #39. Không merge/release/deploy.
- Khôi phục: revert commit thay đổi `components/shop/storefront.tsx` trên nhánh PR #56; không thay đổi API, D1/R2, secrets hoặc dữ liệu.
- Tiếp theo: chạy Quality và Local Integration đúng SHA mới; xử lý lỗi cụ thể nếu có; phát triển độc lập P0/P1/P3 trong các nhánh/phạm vi không xung đột.


## 22/12/2026 — 05:04 (UTC+7), P2 — Hoàn thiện vòng đời focus của menu danh mục

- Tiếp nối commit mã `b7c1a2690ec5ef4737ac8e62f0d29c1c3b92480a` trên nhánh `feat/p2-skip-link-accessibility-20261222`; PR #56.
- Rà soát thêm sau thay đổi Escape: khi popover bị tháo khỏi DOM, focus cần quay lại nút mở; đồng thời tránh để `aria-controls` trỏ đến ID chưa tồn tại lúc menu đóng.
- Sửa `components/shop/storefront.tsx`: dùng ref cho nút danh mục; Escape chỉ xử lý khi popover đang tồn tại, đóng popover và khôi phục focus về nút; chỉ xuất `aria-controls` khi vùng được điều khiển đang render.
- Kiểm tra trước khi ghi: mỗi đoạn thay thế khớp đúng một lần. Chưa chạy test trình duyệt, TypeScript, lint hoặc build.
- CI trên SHA trước chưa thể đại diện cho head mới; truy vấn workflow theo SHA commit mã và commit tài liệu hiện chưa trả về run. Cần xác minh CI mới sau cập nhật.
- Khôi phục: revert commit mã này trên nhánh PR #56; không thay đổi API, dữ liệu, D1/R2 hoặc secrets.
- Tiếp theo: kiểm thử bàn phím (mở, Escape, focus trả về, Tab tiếp tục), aria-expanded/aria-controls và Chromium/WebKit; tiếp tục P0/P1/P3 độc lập.
