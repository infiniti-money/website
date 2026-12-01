# Hướng dẫn AI Agent — Infiniti Money Website

Phạm vi duy nhất: infiniti-money/website. Ghi chú, kế hoạch, PR và báo cáo tiếng Việt. Đọc docs/antigravity-plan.md trước khi lập kế hoạch. Đây là 24 vai trò logic, không giả định 24 tiến trình độc lập.

## Nguyên tắc
- Kiểm tra main, SHA, PR mở, CI, log lỗi và roadmap hiện tại; không dùng trạng thái cũ làm bằng chứng mới.
- Antigravity lập kế hoạch, Codex hoặc agent thực thi trên nhánh riêng. Không sửa cùng tệp đồng thời; chia worktree/nhánh theo phạm vi.
- Chỉ đọc tệp liên quan và tái sử dụng kiểm thử. Không đưa secrets, cookie, dữ liệu khách hàng hay dữ liệu production vào prompt/log/CI.
- Node >=22.13, pnpm 11.25.0 theo package.json. Dùng lockfile, pnpm exec tsc --noEmit, pnpm build và kiểm thử liên quan. D1/R2 preview riêng, không dùng trạng thái local chứa dữ liệu thật.
- Chỉ merge khi CI bắt buộc thành công trên head SHA hiện tại, không xung đột và đã đồng bộ main; kiểm tra lại main. Không hạ tiêu chí hoặc bỏ test lỗi.
- Không tự đổi quyền Sites, không bật thanh toán thật, không chạy DDL, backup hay khôi phục production nếu thiếu quyền/điều kiện. Dùng backup trước migration, restore staging và rollback có chứng cứ.
- Phân biệt đã viết, đã test, đã merge, đã deploy và đã xác minh production. Thiếu bằng chứng thì ghi rõ blocker.
