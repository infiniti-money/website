import type { Metadata } from "next";
import { ArrowUpRight, Laptop, Printer, Camera, Wifi, ShoppingBag, BookOpen } from "lucide-react";
import { ArticleShell } from "@/components/shop/article-shell";
import { services } from "@/lib/catalog";
import { siteOrigin } from "@/lib/post-meta";

export const metadata: Metadata = {
  title: "Trung tâm dịch vụ kỹ thuật | Infiniti Seller",
  description: "Khám phá dịch vụ sửa máy tính, laptop, máy in, lắp đặt camera và mạng Wi-Fi; xem sản phẩm, bài hướng dẫn và gửi yêu cầu kỹ thuật.",
  alternates: { canonical: "/dich-vu" },
  openGraph: { title: "Trung tâm dịch vụ kỹ thuật | Infiniti Seller", description: "Sản phẩm, kiến thức và hỗ trợ kỹ thuật tại một nơi.", url: siteOrigin + "/dich-vu", type: "website", locale: "vi_VN" },
};
const icons = [Laptop, Printer, Camera, Wifi];
export default function ServiceHub() {
  const structured = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem", position: index + 1,
      item: { "@type": "Service", name: service.name, description: service.detail,
        provider: { "@type": "Organization", name: "Infiniti Seller", url: siteOrigin } },
    })),
  };
  return (
    <ArticleShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structured).replace(/</g, "\\u003c")}} />
      <main className="container article-list-page">
        <header className="article-list-hero">
          <div className="eyebrow">INFINITI SELLER · HỖ TRỢ KỸ THUẬT</div>
          <h1>Trung tâm <span>dịch vụ.</span></h1>
          <p>Chọn nhu cầu, tìm hiểu dịch vụ và gửi yêu cầu để cửa hàng xác nhận lịch và báo giá phù hợp.</p>
        </header>
        <div className="catalog-filter-strip"><a className="btn btn-outline small" href="/lich-ky-thuat">Tra cứu lịch kỹ thuật của tôi</a><span>Đăng nhập để xem trạng thái yêu cầu đã gửi.</span></div>
        <section aria-label="Danh mục dịch vụ" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {services.map((service, index) => {
            const Icon = icons[index] || Laptop;
            return (
              <article key={service.id} className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm">
                <Icon aria-hidden="true" size={28} />
                <h2 className="mt-3 text-lg font-semibold">{service.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.detail}</p>
                <p className="my-3 text-sm font-medium">{service.price}</p>
                <a className="btn btn-blue" href={`/?service=${encodeURIComponent(service.id)}#dich-vu`}>Gửi yêu cầu kỹ thuật <ArrowUpRight size={15}/></a>
              </article>
            );
          })}
        </section>
        <section aria-label="Khám phá hệ sinh thái" className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <a href="/#san-pham" className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900">
            <ShoppingBag aria-hidden="true" size={24} />
            <h2 className="mt-2 text-lg font-semibold">Cửa hàng công nghệ</h2>
            <p className="mt-2 text-sm">Khám phá danh mục sản phẩm và gửi yêu cầu mua hàng.</p>
          </a>
          <a href="/bai-viet" className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-slate-900">
            <BookOpen aria-hidden="true" size={24} />
            <h2 className="mt-2 text-lg font-semibold">Thư viện kiến thức</h2>
            <p className="mt-2 text-sm">Đọc hướng dẫn, thông tin kỹ thuật và dịch vụ theo địa phương.</p>
          </a>
        </section>
      </main>
    </ArticleShell>
  );
}
