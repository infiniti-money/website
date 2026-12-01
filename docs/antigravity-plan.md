# Kế hoạch Antigravity × Codex — 2026-12-02

Baseline đã đọc: main 3bb1c58f2215ef80db493bc4e6ab7eba9e4e917d. PR #25–27 đã merge; #28–30 mở, hai check đạt trên SHA tại thời điểm lập kế hoạch. CI main quality và integration đạt. Production smoke 46756132284: 4/17 đạt, 7 endpoint 404; 6 endpoint trả 401 nhưng không thỏa toàn bộ điều kiện smoke. Chưa xác định chính xác SHA production; không kết luận nguyên nhân duy nhất. Đọc lại GitHub trước mỗi lần thực hiện.

## P0–P8, theo thứ tự phụ thuộc

| Pha | Công việc | Tiêu chí nghiệm thu |
|---|---|---|
| P0 | Kiểm tra #28–30, merge tuần tự, đồng bộ tệp API/workflow; điều tra phiên bản Sites và route 404 | Head chính xác, cả hai CI đạt; xác định SHA production và quyền deploy; không bỏ smoke lỗi |
| P1 | Bảo mật checkout, tồn kho, quyền sở hữu, payOS sandbox; chống lặp và race | E2E cùng key/khác key, không âm kho, không thanh toán trùng, quyền truy cập đúng |
| P2 | Liquid Glass toàn bộ màn hình, mobile/desktop, bàn phím, contrast, tải/lỗi | Chromium 390/1440 sáng/tối; ảnh sau tải, kiểm tra tràn ngang và focus; Safari/Android thật ghi rõ nếu chưa có |
| P3 | Dashboard và phân trang quản trị, báo cáo, tồn kho, Excel | Số liệu toàn tập, không tải PII ngoài tab, đối chiếu dữ liệu giả >200 đơn, export không cắt ngầm |
| P4 | D1: tìm kiếm tiếng Việt, chỉ mục, giảm rows_read và payload | EXPLAIN, kết quả tương đương, benchmark trước/sau, staging backup/restore và rollback; chỉ mục staged không phải production |
| P5 | Dịch vụ Infiniti Care: theo dõi, xác nhận, đổi lịch có điều kiện, lịch ICS; tích hợp đối tác có quyền | Luồng khách/owner, kiểm tra trạng thái và timezone, không lộ PII; không giả lập tích hợp thật |
| P6 | PWA, SEO, bảo mật, hiệu năng | Cache chỉ fallback tĩnh, no-store/noindex, sitemap/canonical đúng, kiểm tra private route, đo CWV |
| P7 | QA tổng thể, CI, kiểm tra hồi quy và ảnh artifact | TypeScript, build, HTTP D1/R2, Chromium checkout/dịch vụ/admin; lưu log và ảnh không chứa dữ liệu thật |
| P8 | Phát hành và vận hành | Backup D1/R2, restore staging, deploy đúng SHA khi có quyền, smoke 17/17 theo hợp đồng, xác minh rollback; không tuyên bố release nếu thiếu điều kiện |

## 24 vai trò logic
1 Điều phối, 2 Kiến trúc, 3 Quản lý sản phẩm, 4 Phân tích repo, 5 Frontend, 6 Liquid Glass, 7 Mobile, 8 Accessibility, 9 Backend, 10 D1/SQL, 11 R2/media, 12 Danh mục, 13 Checkout, 14 Thanh toán, 15 Dịch vụ kỹ thuật, 16 Quản trị, 17 Báo cáo, 18 Bảo mật, 19 Hiệu năng, 20 PWA, 21 SEO, 22 QA/E2E, 23 CI/CD, 24 Release/rollback. Điều phối phân nhiệm theo pha; không yêu cầu chạy đồng thời mọi vai trò.

## Chu kỳ
Mỗi chu kỳ 4 giờ nếu có automation được cấu hình: đọc trạng thái, chọn 1–3 việc phụ thuộc rõ ràng, lập kế hoạch theo file, viết patch và test, mở PR, kiểm CI và sửa lỗi cụ thể, merge khi đạt, ghi lại SHA/bằng chứng/blocker. Không tạo lịch chạy mới hoặc tăng quyền chỉ từ tài liệu này.

## Cách khởi động
Mở thư mục gốc repo trong Antigravity. Dùng /plan, yêu cầu đọc AGENTS.md và tài liệu này, lập kế hoạch P0 với SHA hiện tại, danh sách tệp và test. Chuyển patch sang Codex hoặc Antigravity agent sau khi duyệt kế hoạch. Không chạy hai agent ghi cùng tệp. Kiểm tra lại CI trước merge.

Nguồn hướng dẫn Antigravity: https://antigravity.google/docs/rules/ và https://antigravity.google/docs/dynamic-workflows/ . Không giả định Antigravity đã được kết nối hay cài đặt.
