# Nghiệm thu chỉ mục D1 — chưa áp dụng production

SQL trong ops/d1 không nằm trong thư mục migration tự động. CI chạy trên SQLite bộ nhớ với 12.000 đơn, lịch và sản phẩm giả, đo trung vị sáu lần chạy, kiểm tra EXPLAIN QUERY PLAN, kết quả trước/sau, tính toàn vẹn và rollback. Thời gian chỉ là phép đo local, không phải latency D1 production.

Sau khi có quyền hạ tầng: backup D1/R2 và xác minh restore staging; kiểm tra tên chỉ mục không trùng; chạy SQL trên staging, đo rows_read, latency P50/P95 và dung lượng. Chỉ áp dụng production khi chủ hạ tầng chấp thuận, không chạy trong request. Rollback chỉ drop đúng các index đề xuất do đợt triển khai tạo; không xóa bảng hay dữ liệu. Tích hợp metadata Drizzle và migration chính thức sau nghiệm thu staging. Không dùng bản SQL này để tuyên bố production đã tối ưu.

Tìm kiếm danh mục giảm số ứng viên chuẩn hóa bằng cách đưa lọc danh mục/tồn kho vào CTE; không cần schema mới. Giữ nguyên truy vấn tham số hóa và Unicode tiếng Việt.
