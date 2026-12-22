import Admin from "@/components/shop/admin";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { admin, seedCatalog, HttpError } from "@/lib/server";
export const dynamic = "force-dynamic";
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireChatGPTUser("/admin");
  try {
    await admin();
    await seedCatalog();
  } catch (error) {
    // Chỉ lỗi xác thực/phân quyền mới hiển thị trạng thái không có quyền.
    // Lỗi D1 hoặc seedCatalog phải nổi lên error boundary để không che sự cố vận hành.
    if (!(error instanceof HttpError) || ![401, 403].includes(error.status)) throw error;
    return (
      <main style={{ padding: 60, fontFamily: "sans-serif" }}>
        <h1>Không có quyền quản trị</h1>
        <p>Trang quản trị dành cho chủ cửa hàng.</p>
        <a href="/">Về cửa hàng</a>
      </main>
    );
  }
  return <Admin initialTab={(await searchParams).tab} />;
}
