---
trigger: model_decision
description: "Áp dụng khi lập kế hoạch, xử lý CI, tối ưu D1, checkout hoặc chuẩn bị phát hành website."
---
# Quy tắc nghiệm thu
Đọc docs/antigravity-plan.md và AGENTS.md. Ưu tiên P0–P8 theo phụ thuộc; phân biệt 24 vai trò logic với agent thực tế. Mọi thay đổi có test và bằng chứng head SHA. Production smoke lỗi là blocker phát hành, không bỏ kiểm tra hoặc đổi quyền truy cập để làm xanh CI. Không tự chạy migration/backup production. Chỉ sử dụng dữ liệu giả trong CI. Với phát hành, báo cáo chính xác kết quả smoke, SHA đã deploy, backup, restore và rollback.
