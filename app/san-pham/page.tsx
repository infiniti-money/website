import type { Metadata } from "next";
import { ArticleShell } from "@/components/shop/article-shell";
import { catalogPage } from "@/lib/server";
import { categories } from "@/lib/catalog";

export const dynamic = "force-dynamic";
type Filters = Record<string,string|string[]|undefined>;
export async function generateMetadata({searchParams}:{searchParams:Promise<Filters>}):Promise<Metadata>{
  const input=await searchParams;
  const filtered=Object.keys(input).length>0;
  return {title:"Danh mục sản phẩm | Infiniti Seller",description:"Tra cứu sản phẩm đang mở bán và tình trạng tồn kho.",alternates:{canonical:"/san-pham"},robots:{index:!filtered,follow:true}};
}
export default async function CatalogPage({searchParams}:{searchParams:Promise<Filters>}) {
  const input=await searchParams, params=new URLSearchParams();
  for (const key of ["q","category","sort","stock","page"]) {
    const value=input[key];
    if(typeof value==="string") params.set(key,value);
  }
  const result=await catalogPage(params);
  function link(page:number) { const next=new URLSearchParams(params); next.set("page",String(page)); return "/san-pham?"+next.toString(); }
  return <ArticleShell><main className="container article-list-page">
    <header className="article-list-hero"><div className="eyebrow">INFINITI SELLER · DANH MỤC</div><h1>Sản phẩm <span>đang bán.</span></h1><p>Tra cứu danh mục thực tế của cửa hàng, không trộn dữ liệu minh họa. Giá và tồn kho được xác nhận khi đặt hàng.</p></header>
    <form action="/san-pham" method="get" className="article-search-form">
      <label>Tìm kiếm<input name="q" maxLength={100} defaultValue={params.get("q")||""} placeholder="Tên hoặc thông số"/></label>
      <label>Danh mục<select name="category" defaultValue={params.get("category")||""}><option value="">Tất cả</option>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Sắp xếp<select name="sort" defaultValue={params.get("sort")||"featured"}><option value="featured">Mặc định</option><option value="low">Giá tăng dần</option><option value="high">Giá giảm dần</option></select></label>
      <label><span>Còn hàng</span><select name="stock" defaultValue={params.get("stock")||""}><option value="">Tất cả</option><option value="1">Còn tồn kho</option></select></label>
      <button className="btn btn-blue">Tìm sản phẩm</button>
    </form>
    <p className="my-4" role="status">{result.count} kết quả · Trang {result.page}/{result.pages}</p>
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Kết quả tìm kiếm">
      {result.products.map(p=><article className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900" key={p.id}>
        <h2 className="text-lg font-semibold">{p.name}</h2><p className="my-2 text-sm">{p.specs}</p><p className="text-sm">{p.stock>0?"Còn hàng":"Hết hàng"}</p>
        <a className="btn btn-outline small mt-3" href={"/?product="+encodeURIComponent(p.id)}>Xem chi tiết</a>
      </article>)}
    </section>
    {!result.products.length&&<p className="empty-state">Không tìm thấy sản phẩm phù hợp.</p>}
    <nav className="catalog-pagination" aria-label="Phân trang">{result.page>1&&<a className="btn btn-outline small" href={link(result.page-1)}>Trang trước</a>}{result.page<result.pages&&<a className="btn btn-outline small" href={link(result.page+1)}>Trang sau</a>}</nav>
  </main></ArticleShell>;
}
