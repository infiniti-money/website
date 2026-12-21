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


## 21/12/2026 — 12:59 (UTC+7), P4/P7 — Bù trừ object R2 khi D1 không ghi được metadata

- Nhánh `fix/p4-r2-d1-asset-compensation-20261221`, tạo từ main `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- Phát hiện từ luồng `POST /api/admin/upload`: R2 object được ghi trước, sau đó mới INSERT metadata vào D1. Nếu INSERT thất bại, object R2 có thể mồ côi vì không có bước xóa bù trừ.
- Thay đổi:
  - `lib/r2-asset-commit.mjs`: thêm `commitStoredAsset()`; nếu put hoặc persist lỗi, thử rollback object và luôn ném lại lỗi gốc; lỗi rollback được báo riêng qua callback.
  - `app/api/[...path]/route.ts`: dùng helper cho nhánh R2, gọi `BUCKET.delete(id)` khi ghi metadata D1 thất bại; không thay đổi nhánh Cloudinary.
  - `scripts/verify-r2-asset-commit.mjs`: thêm 5 ca cho thành công, put lỗi, D1 lỗi, rollback lỗi và thiếu rollback.
  - `.github/workflows/quality.yml`: thêm bước chạy kiểm thử bù trừ.
- Commit: helper `21d769a042a91514d6202215515c61807435e0a1`; route `2b0620e28946ef5d417b3b32508da26b9d92183a`; test `aa9d4cceb00338ac8ab2e66e5a1b5ac35ba088ed`; workflow `1f5b5f4d8f4e08f02d90ad449001a357dd6afe76`.
- Kiểm tra nhanh Node inline theo cùng hợp đồng helper: **5/5 đạt**. Chưa chạy trực tiếp script trong checkout, TypeScript, build hoặc CI mới.
- Chưa chạy DDL, không upload object vào R2 staging/production, không thay đổi D1 hoặc dữ liệu khách hàng. D1 index staged vẫn chỉ được đo bằng fixture SQLite 12.000 dòng và query plan rehearsal đã có trong CI.
- Khôi phục: revert các commit helper/route/test/workflow trên nhánh PR #44; không cần khôi phục dữ liệu vì chưa có thao tác storage thật.
- Tiếp theo: tạo PR, chạy Quality + Local integration; xác nhận TypeScript, test helper, build và kiểm thử D1/R2 local trước khi review. Cloudinary cleanup khi D1 lỗi chưa được xử lý trong thay đổi này.


## 21/12/2026 — 12:59 (UTC+7), P4/P7 — Kết quả CI cho bù trừ R2/D1

- PR #44 head `79fa445aa0c9a3e4f44d9d0e035d1f64ad8e8f7e`.
- Quality checks [run 50739697296](https://github.com/infiniti-money/website/actions/runs/50739697296): success; bước `Test R2 asset compensation` success; TypeScript và production build success.
- Local integration checks [run 50739697287](https://github.com/infiniti-money/website/actions/runs/50739697287): success; build, commerce, D1/R2 local, SEO và Chromium hoàn tất.
- Không thực hiện upload R2 thật hoặc migration D1 staging/production; CI sử dụng môi trường local/fixture.
- PR hiện mergeable=true; giữ Draft đến khi mô tả và phạm vi Cloudinary cleanup được review. Không merge/deploy do P0 production đang chặn.


## 21/12/2026 — 17:03 (UTC+7), P4/P7 — Bổ sung định danh object khi rollback R2 lỗi

- **Mục tiêu:** xử lý nhận xét rà soát trên PR #44: nếu D1 INSERT thất bại và `BUCKET.delete(id)` cũng thất bại, log phải có khóa object để có thể truy vết và dọn thủ công.
- **Trạng thái trước:** nhánh `fix/p4-r2-d1-asset-compensation-20261221`, head nền `9b136f5c097fd1ed39ca66917ef8accd6c5d726b`; callback chỉ ghi Error, không ghi object ID.
- **Thay đổi:** `app/api/[...path]/route.ts` đổi log sang `console.error("R2 cleanup failed after asset upload", { id, error })`; chỉ ghi UUID object do hệ thống sinh và lỗi kỹ thuật, không ghi tên tệp, URL khách hàng, cookie hoặc bí mật.
- **Lý do:** cho phép vận hành xác định chính xác object mồ côi khi thao tác xóa bù trừ thất bại; giữ nguyên lỗi D1 gốc do helper đã bảo toàn lỗi này.
- **Kiểm thử:** chưa chạy trực tiếp trong checkout; cần chạy `node scripts/verify-r2-asset-commit.mjs`, TypeScript và CI trên head mới. Test helper hiện kiểm tra callback nhận lỗi rollback; chưa có test tích hợp route để kiểm tra cấu trúc log.
- **Chưa làm:** chưa mở rộng Cloudinary compensation; chưa chạy upload R2 thật, D1 staging/production, migration hoặc deploy. P0 hosting smoke vẫn là blocker phát hành.
- **Khôi phục:** revert commit sửa log trên nhánh PR #44; không cần khôi phục dữ liệu.
- **Tiếp theo:** xác minh CI đúng SHA mới, bổ sung kiểm tra log nếu có harness route phù hợp; xử lý Cloudinary rollback thành phạm vi độc lập sau khi rà soát API delete/signature và kiểm thử giả lập.


## 21/12/2026 — 23:04 (UTC+7), P4/P7 — Bổ sung hồi quy lỗi logger khi bù trừ R2

- **Mục tiêu:** kiểm tra trường hợp logger báo lỗi dọn object R2 cũng ném exception, bảo đảm không che lỗi gốc khi ghi metadata D1 thất bại.
- **Trạng thái trước:** PR #44, nhánh `fix/p4-r2-d1-asset-compensation-20261221`, head đã xác minh trước lượt này `f69c9fa9402986af4f37b9dc19bebc9ae5c61713`; PR đang mở, không draft. Main baseline được PR ghi nhận là `10c86b256e2f28ad98be77a15981dc419a3b0ff9`.
- **Thay đổi mã:** `scripts/verify-r2-asset-commit.mjs` bổ sung ca thứ sáu: D1 lỗi, rollback R2 lỗi, callback logger tiếp tục lỗi; assertion xác nhận exception cuối cùng vẫn chính là lỗi D1 ban đầu. Không thay đổi hành vi runtime.
- **Lý do:** helper `commitStoredAsset` đã chủ động nuốt lỗi phát sinh trong callback ghi log để bảo toàn lỗi gốc; ca hồi quy mới khóa chặt hợp đồng này, tránh regression khi thay logger.
- **Commit:** [a3b1aab0fa82cc3c11d9866cf46d2f0e40c31df0](https://github.com/infiniti-money/website/commit/a3b1aab0fa82cc3c11d9866cf46d2f0e40c31df0). Tệp mã/test: `scripts/verify-r2-asset-commit.mjs`.
- **Kiểm thử:** đã thêm assertion vào bộ kiểm tra Node; chưa thể chạy trực tiếp trong môi trường checkout của lượt này. Chờ Quality/Local Integration trên head mới; không lấy CI của SHA cũ làm bằng chứng.
- **Chưa làm:** chưa kiểm thử upload R2 thật, D1 staging/production, migration, Cloudinary cleanup, backup/restore hay deploy. P0 xác minh SHA production và smoke vẫn là blocker trước phát hành.
- **Khôi phục:** revert commit test trên nhánh PR #44; không cần migration hoặc khôi phục dữ liệu.
- **Việc tiếp theo:** xác minh CI trên head mới; tiếp tục nghiên cứu bù trừ Cloudinary trong phạm vi riêng sau khi xác nhận API delete và có harness kiểm thử phù hợp. Không merge/deploy production khi chưa đạt gate P0/P8.
