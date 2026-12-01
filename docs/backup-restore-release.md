# Sao lưu, khôi phục và nghiệm thu production

- CI chạy diễn tập backup/restore SQLite bằng toàn bộ migration và dữ liệu giả. Đây không phải bản sao lưu D1/R2 production.
- Trước mỗi phát hành có migration: chủ hạ tầng xác định đúng D1 và R2, tạo bản export/snapshot D1, kiểm tra mã hóa, quyền truy cập, checksum và lưu ngoài runner. Sao lưu R2 theo manifest key/size/checksum. Không đưa dữ liệu khách hàng hoặc secrets vào GitHub.
- Khôi phục trên D1/R2 staging mới, đối chiếu số bản ghi, tính toàn vẹn, trigger tồn kho, dữ liệu ảnh và quyền; không ghi đè production cho đến khi được nghiệm thu và có phương án quay lui.
- Sau deploy, kiểm tra phiên bản/commit của hạ tầng, trang chủ, /dich-vu, /bai-viet, /robots.txt, /sitemap.xml và quyền truy cập /admin. Không tạo đơn hoặc giao dịch thật trong smoke test.
- PWA chỉ cache trang ngoại tuyến tĩnh; không cache HTML động, API, giỏ hàng, đơn, quản trị hoặc thanh toán. Kiểm tra cài đặt trên Android/iOS thật trước nghiệm thu.

## Kiểm tra production chỉ đọc

Workflow `Production smoke (read-only)` chạy thủ công trên main, kiểm tra 15 endpoint đúng origin, Content-Type, no-store và giới hạn danh mục. Không cung cấp cookie, secrets hoặc ghi dữ liệu; không theo redirect. Lưu log kết quả nhưng không lưu nội dung phản hồi. Kết quả smoke không chứng minh SHA đã triển khai hoặc đã sao lưu production; cần đối chiếu lịch sử phát hành tại hạ tầng Sites.
