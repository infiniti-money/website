"use client";
import { useEffect, useState, useRef } from "react";
import { summarizeOrders, reportCsv, dailyPaidTrend, lowStockProducts } from "@/lib/admin-metrics.mjs";
import { isValidAdminPage } from "@/lib/admin-list-contract.mjs";
import { templateXlsx, exportXlsx, productRows, importXlsx } from "@/lib/product-excel";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  CalendarDays,
  Images,
  Plug,
  Settings,
  ArrowUpRight,
  Plus,
  Search,
  Pencil,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Download,
  Menu,
  BookOpen,
  WalletCards,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { money, categories, services, type Product } from "@/lib/catalog";
import { api, statusLabels } from "@/lib/client";
import Dialog from "./dialog";
import ThemeControl from "./theme-control";
import MediaUploader from "./media-uploader";
import PostsManager from "./posts-manager";
import PaymentSettings from "./payment-settings";
import VerifyPayment from "./verify-payment";
import { isWalletId, paymentMethodName } from "@/lib/payment-links";
const tabs = [
  ["overview", "Tổng quan", LayoutDashboard],
  ["products", "Sản phẩm", Package],
  ["orders", "Đơn hàng", ShoppingBag],
  ["customers", "Khách hàng", Users],
  ["bookings", "Lịch kỹ thuật", CalendarDays],
  ["media", "Thư viện ảnh", Images],
  ["posts", "Bài viết", BookOpen],
  ["payments", "Thanh toán", WalletCards],
  ["integrations", "Kết nối dịch vụ", Plug],
  ["settings", "Cài đặt cửa hàng", Settings],
] as const;
const providerInfo: Record<
  string,
  { name: string; description: string; keys: string[]; docs: string }
> = {
  payos: {
    name: "payOS",
    description:
      "Tạo liên kết thanh toán QR; xác nhận thanh toán qua webhook có chữ ký.",
    keys: ["PAYOS_CLIENT_ID", "PAYOS_API_KEY", "PAYOS_CHECKSUM_KEY"],
    docs: "https://payos.vn/docs/",
  },
  cloudinary: {
    name: "Cloudinary",
    description:
      "Lưu ảnh trên Cloudinary bằng yêu cầu đã ký. Khi chưa cấu hình, ảnh dùng kho R2 của website.",
    keys: [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ],
    docs: "https://cloudinary.com/documentation/upload_images",
  },
  shopee: {
    name: "Shopee Open Platform",
    description: "Chuẩn bị kết nối gian hàng Shopee, sản phẩm và đơn hàng theo quyền ứng dụng được cấp. Chưa tự đồng bộ.",
    keys: ["SHOPEE_PARTNER_ID", "SHOPEE_PARTNER_KEY", "SHOPEE_SHOP_ID"],
    docs: "https://open.shopee.com/",
  },
  lazada: {
    name: "Lazada Open Platform",
    description: "Kết nối cửa hàng Lazada qua ứng dụng đối tác, cần thông tin API và ủy quyền từ chủ shop.",
    keys: ["LAZADA_APP_KEY", "LAZADA_APP_SECRET"],
    docs: "https://open.lazada.com/",
  },
  tiktokshop: {
    name: "TikTok Shop",
    description: "Kết nối gian hàng TikTok Shop qua API đối tác và cơ chế cấp quyền riêng cho cửa hàng.",
    keys: ["TIKTOK_SHOP_APP_KEY", "TIKTOK_SHOP_APP_SECRET"],
    docs: "https://partner.tiktokshop.com/",
  },
  tiki: {
    name: "Tiki",
    description: "Chuẩn bị tích hợp gian hàng Tiki và quyền API quản lý sản phẩm, đơn hàng từ đối tác.",
    keys: ["TIKI_API_TOKEN"],
    docs: "https://sellercenter.tiki.vn/",
  },
  shopify: {
    name: "Shopify",
    description: "Kết nối cửa hàng Shopify qua Admin API với quyền phù hợp để quản lý hàng hóa và đơn hàng.",
    keys: ["SHOPIFY_SHOP_DOMAIN", "SHOPIFY_ADMIN_ACCESS_TOKEN"],
    docs: "https://shopify.dev/docs/api/admin-graphql",
  },
  woocommerce: {
    name: "WooCommerce",
    description: "Kết nối website bán hàng WooCommerce bằng REST API key và URL website HTTPS.",
    keys: ["WOOCOMMERCE_STORE_URL", "WOOCOMMERCE_CONSUMER_KEY", "WOOCOMMERCE_CONSUMER_SECRET"],
    docs: "https://woocommerce.github.io/woocommerce-rest-api-docs/",
  },
  sapo: {
    name: "Sapo",
    description: "Chuẩn bị tích hợp dữ liệu bán hàng với Sapo khi tài khoản có quyền API tương ứng.",
    keys: ["SAPO_API_KEY", "SAPO_API_SECRET"],
    docs: "https://www.sapo.vn/",
  },
  kiotviet: {
    name: "KiotViet",
    description: "Kết nối phần mềm KiotViet thông qua thông tin API từ tài khoản bán hàng có quyền tích hợp.",
    keys: ["KIOTVIET_CLIENT_ID", "KIOTVIET_CLIENT_SECRET", "KIOTVIET_RETAILER"],
    docs: "https://www.kiotviet.vn/",
  },
  viettelpost: {
    name: "Viettel Post",
    description: "Cấu hình tài khoản Viettel Post để chuẩn bị tích hợp vận đơn và tra cứu giao hàng. Chưa tự động tạo đơn.",
    keys: ["VIETTELPOST_USERNAME", "VIETTELPOST_PASSWORD"],
    docs: "https://viettelpost.com.vn/",
  },
  ghn: {
    name: "Giao Hàng Nhanh (GHN)",
    description: "Chuẩn bị kết nối giao hàng GHN. Cần token và mã cửa hàng hợp lệ; chưa phát sinh đơn vận chuyển.",
    keys: ["GHN_TOKEN", "GHN_SHOP_ID"],
    docs: "https://api.ghn.vn/",
  },
  ghtk: {
    name: "Giao Hàng Tiết Kiệm (GHTK)",
    description: "Chuẩn bị kết nối GHTK bằng token do đối tác cấp; chưa tạo vận đơn tự động.",
    keys: ["GHTK_TOKEN"],
    docs: "https://giaohangtietkiem.vn/",
  },
  jnt: {
    name: "J&T Express",
    description: "Hướng dẫn kết nối J&T Express sau khi được cấp tài khoản đối tác và thông số API.",
    keys: ["JNT_CUSTOMER_CODE", "JNT_API_KEY"],
    docs: "https://jtexpress.vn/",
  },
  haravan: {
    name: "Haravan Omnichannel",
    description:
      "Nhập sản phẩm, tồn kho và đơn hàng từ Haravan. Các sàn cần được kết nối trong tài khoản Haravan của bạn.",
    keys: ["HARAVAN_ACCESS_TOKEN"],
    docs: "https://docs.haravan.com/docs/get-started/overview/",
  },
};
function formatHaravanSyncTime(value: unknown): string {
  // Không hiển thị ngày giả khi dữ liệu đồng bộ bị thiếu hoặc sai.
  if (typeof value !== "string" || !value.trim()) return "Không rõ thời điểm";
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
    : "Không rõ thời điểm";
}
export default function Admin({
  initialTab = "overview",
}: {
  initialTab?: string;
}) {
  const [tab, setTab] = useState(
      tabs.some((t) => t[0] === initialTab) ? initialTab : "overview",
    ),
    [loaded, setLoaded] = useState<{tab:string;value:any}|null>(null),
    [error, setError] = useState(""),
    [query, setQuery] = useState(""),
    [edit, setEdit] = useState<Partial<Product> | null>(null),
    [provider, setProvider] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [importReport, setImportReport] = useState(""),
    [sidebar, setSidebar] = useState(false);
  const data=loaded?.tab===tab?loaded.value:null;
  const activeTab=useRef(tab);activeTab.current=tab;
  const loadController=useRef<AbortController|null>(null);
  const [verifyOrder, setVerifyOrder] = useState<any>(null);
  const excelInput = useRef<HTMLInputElement>(null);
  async function handleExcel(file: File) {
    setBusy(true); setImportReport("");
    try {
      const rows = await importXlsx(file);
      const parsed = rows.map((row, i) => ({row: i+2, product: {
        name: row.name, category: row.category, price: Number(row.price), original_price: Number(row.original_price),
        stock: Number(row.stock), image: row.image || "/product-placeholder.svg", description: row.description,
        specs: row.specs, tag: row.tag, active: Number(row.active),
      }}));
      const errors = parsed.filter(({product:p}) => !p.name || !categories.includes(p.category) || p.category === "Tất cả" ||
        !Number.isInteger(p.price) || p.price < 1000 || p.price > 999999999 ||
        !Number.isInteger(p.original_price) || p.original_price < 0 || p.original_price > 999999999 ||
        !Number.isInteger(p.stock) || p.stock < 0 || p.stock > 99999 ||
        ![0,1].includes(p.active) || p.name.length > 160 || p.description.length > 4000 || p.specs.length > 300 || p.tag.length > 40 ||
        !(p.image === "/product-placeholder.svg" || p.image.startsWith("/api/media/") || /^https:\/\//.test(p.image)));
      if(errors.length) throw new Error(`Có ${errors.length} dòng không hợp lệ (dòng ${errors.slice(0,10).map(x=>x.row).join(", ")}). Chưa nhập sản phẩm nào.`);
      if(!parsed.length) throw new Error("File Excel không có sản phẩm.");
      if(!window.confirm(`Nhập thêm ${parsed.length} sản phẩm? Các sản phẩm đã có sẽ không bị sửa.`)) return;
      let count=0;
      for(let i=0;i<parsed.length;i+=50){
        const result=await api("admin/products/import",{products:parsed.slice(i,i+50).map(x=>x.product)});
        count+=result.imported||0;
      }
      setImportReport(`Đã thêm ${count}/${parsed.length} sản phẩm từ Excel. Không thay đổi sản phẩm cũ.`);
      toast.success(`Đã thêm ${count} sản phẩm`);await load();
    }catch(error){const message=(error as Error).message;setImportReport(message);toast.error(message);}
    finally{setBusy(false);if(excelInput.current)excelInput.current.value="";}
  }
  async function load() {
    const requested=activeTab.current;
    loadController.current?.abort();
    const controller=new AbortController();loadController.current=controller;
    try {
      const response=await fetch("/api/admin/view?"+new URLSearchParams({tab:requested}),{signal:controller.signal,cache:"no-store"});
      if(!response.ok)throw Error("Không tải được dữ liệu quản trị.");
      const value=await response.json() as {tab?:string};
      if(value.tab!==requested)throw Error("Dữ liệu không hợp lệ.");
      if(!controller.signal.aborted&&activeTab.current===requested){setLoaded({tab:requested,value});setError("");}
    }catch(e){if(!controller.signal.aborted&&activeTab.current===requested)setError((e as Error).message);}
  }
  useEffect(()=>{setError("");void load();return ()=>loadController.current?.abort();},[tab]);
  async function exportProducts(){
    setBusy(true);
    try{
      const result=await api("admin/products/export");
      if(!Array.isArray(result.products))throw Error("Không tải được danh mục.");
      exportXlsx(productRows(result.products),"san-pham-infiniti-seller.xlsx");
    }catch(e){toast.error((e as Error).message);}
    finally{setBusy(false);}
  }
  useEffect(() => {
    function restoreTab() {
      const selected =
        window.location.pathname === "/admin/bai-viet"
          ? "posts"
          : new URLSearchParams(window.location.search).get("tab") ||
            "overview";
      setTab(tabs.some((t) => t[0] === selected) ? selected : "overview");
      setSidebar(false);
      setQuery("");
    }
    window.addEventListener("popstate", restoreTab);
    return () => window.removeEventListener("popstate", restoreTab);
  }, []);
  async function action(path: string, body: any, method = "POST") {
    setBusy(true);
    try {
      const r = await api(path, body, method);
      toast.success(r.message || "Đã cập nhật");
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const title = tabs.find((t) => t[0] === tab)?.[1];
  const [listPage,setListPage]=useState(1),[listStatus,setListStatus]=useState(""),[listRetry,setListRetry]=useState(0);
  const [list,setList]=useState<{key:string;rows:any[];count:number;page:number;pages:number}|null>(null);
  const [listError,setListError]=useState("");
  const listKey=JSON.stringify([tab,listStatus,listPage,query]);
  useEffect(()=>{
    setListPage(1);setListStatus("");setList(null);
  },[tab]);
  useEffect(()=>{
    if(!["orders","bookings","products","customers"].includes(tab)||!data)return;
    const controller=new AbortController();
    setList(null);setListError("");
    const params=new URLSearchParams({page:String(listPage),status:listStatus,q:query});
    const timer=window.setTimeout(()=>fetch("/api/admin/"+tab+"/page?"+params,{signal:controller.signal,cache:"no-store"}).then(async response=>{
      if(!response.ok)throw Error("Không tải được danh sách.");
      const result=await response.json() as {rows:any[];count:number;page:number;pages:number};
      if(!isValidAdminPage(result))throw Error("Dữ liệu phân trang không hợp lệ.");
      if(!controller.signal.aborted){
        if(result.page!==listPage)setListPage(result.page);
        setList({...result,key:listKey});
      }
    }).catch(()=>{if(!controller.signal.aborted)setListError("Không tải được danh sách. Vui lòng thử lại.");}),180);
    return ()=>{window.clearTimeout(timer);controller.abort();};
  },[tab,data,listKey,listRetry]);
  const currentList=list?.key===listKey?list:null;
  function listControls(){
    const statuses=tab==="orders"?["pending","processing","shipped","completed","cancelled"]:["new","confirmed","completed","cancelled"];
    return <div className="catalog-filter-strip">
      {(tab==="orders"||tab==="bookings")&&<label>Trạng thái <select value={listStatus} onChange={e=>{setListStatus(e.target.value);setListPage(1);}}><option value="">Tất cả</option>{statuses.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select></label>}
      <span role="status">{listError||(!currentList?"Đang tải…":currentList.count+" mục · Trang "+currentList.page+"/"+currentList.pages)}</span>
      {listError&&<button type="button" className="btn btn-outline small" onClick={()=>setListRetry(v=>v+1)}>Thử lại</button>}
      <div className="catalog-pagination"><button type="button" disabled={!currentList||currentList.page<=1} onClick={()=>currentList&&setListPage(currentList.page-1)}>Trang trước</button><button type="button" disabled={!currentList||currentList.page>=currentList.pages} onClick={()=>currentList&&setListPage(currentList.page+1)}>Trang sau</button></div>
    </div>;
  }
  const [reportDays, setReportDays] = useState(0);
  const [remoteReport,setRemoteReport]=useState<{days:number;report:ReturnType<typeof summarizeOrders>;trend:ReturnType<typeof dailyPaidTrend>}|null>(null);
  const [reportError,setReportError]=useState(false);
  const [reportRetry,setReportRetry]=useState(0);
  useEffect(()=>{
    if(tab!=="overview"||!data)return;
    const controller=new AbortController();
    setRemoteReport(null);setReportError(false);
    fetch("/api/admin/report?days="+reportDays,{signal:controller.signal,cache:"no-store"}).then(async r=>{
      if(!r.ok)throw Error("report");
      const value=await r.json() as NonNullable<typeof remoteReport>;
      if(value.days!==reportDays||!value.report||!Array.isArray(value.trend))throw Error("report");
      // Không hiển thị hoặc xuất số liệu sai hợp đồng báo cáo.
      reportCsv(value.report, reportDays);
      if(value.trend.length>366||!value.trend.every(p=>p&&typeof p.day==="string"&&Number.isSafeInteger(p.total)&&p.total>=0))throw Error("report");
      // Không chấp nhận ngày trùng hoặc tổng biểu đồ vượt doanh thu báo cáo.
      const trendDays = new Set<string>();
      let trendTotal = 0;
      for (const point of value.trend) {
        if (trendDays.has(point.day) || point.total > value.report.collected - trendTotal) throw Error("report");
        trendDays.add(point.day);
        trendTotal += point.total;
      }
      if(!controller.signal.aborted)setRemoteReport(value);
    }).catch(()=>{if(!controller.signal.aborted)setReportError(true);});
    return ()=>controller.abort();
  },[tab,data,reportDays,reportRetry]);
  const reportReady=remoteReport?.days===reportDays;
  const report=reportReady?remoteReport.report:{count:0,paid:0,pending:0,collected:0};
  const [stockThreshold,setStockThreshold] = useState(5);
  const trend = reportReady?remoteReport.trend:[];
  const lowStock = lowStockProducts(data?.products || [],stockThreshold);
  const lowStockCount=Number(data?.productSummary?.["low"+stockThreshold]||0);
  const peak = Math.max(1,...trend.map(p=>p.total));
  function downloadReport() {
    if (!reportReady) return;
    try {
      const url = URL.createObjectURL(new Blob([reportCsv(report, reportDays)], {type:"text/csv;charset=utf-8"}));
      const link = document.createElement("a");
      try {
        link.href = url;
        link.download = "infiniti-bao-cao-don-hang.csv";
        document.body.appendChild(link);
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      toast.error("Không thể xuất báo cáo. Vui lòng tải lại dữ liệu và thử lại.");
    }
  }
  function changeTab(t: string) {
    const path =
      t === "posts"
        ? "/admin/bai-viet"
        : t === "overview"
          ? "/admin"
          : `/admin?tab=${t}`;
    if (window.location.pathname + window.location.search !== path)
      window.history.pushState(null, "", path);
    setTab(t);
    setQuery("");
    setSidebar(false);
  }
  return (
    <div className="admin-shell">
      <Toaster position="bottom-center" richColors />
      <aside className={`admin-sidebar ${sidebar ? "open" : ""}`}>
        <a className="brand" href="/">
          <span className="brand-icon">∞</span>
          <span>
            infiniti
            <span className="brand-second">
              seller<span className="brand-dot">.</span>
            </span>
          </span>
        </a>
        <span className="admin-workspace">KHÔNG GIAN QUẢN TRỊ</span>
        <nav>
          {tabs.map(([id, name, Icon]) => (
            <button
              key={id}
              className={id === tab ? "active" : ""}
              onClick={() => changeTab(id)}
            >
              <Icon size={18} />
              {name}
              {id === "bookings" &&
                (data?.bookingSummary?.pending||0) >
                  0 && (
                  <i>
                    {
                      data.bookingSummary.pending
                    }
                  </i>
                )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="admin-avatar">IS</div>
          <div>
            <b>Infiniti Seller</b>
            <small>Chủ cửa hàng</small>
          </div>
          <a href="/" aria-label="Mở cửa hàng">
            <ArrowUpRight size={18} />
          </a>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <button
            className="icon-button mobile-admin"
            aria-label="Menu quản trị"
            onClick={() => setSidebar(!sidebar)}
          >
            <Menu size={22} />
          </button>
          <span>
            Quản trị <span>/</span> <b>{title}</b>
          </span>
          <ThemeControl />
          <a className="btn btn-outline small" href="/">
            Xem cửa hàng <ArrowUpRight size={14} />
          </a>
        </header>
        <main className="admin-content">
          <div className="admin-title">
            <div>
              <div className="eyebrow">INFINITI SELLER · MANAGEMENT</div>
              <h1>
                {tab === "overview" ? "Chào bạn, một ngày hiệu quả!" : title}
              </h1>
              <p>
                {tab === "overview"
                  ? "Mọi hoạt động của cửa hàng, trong một không gian."
                  : "Quản lý và cập nhật cửa hàng của bạn."}
              </p>
            </div>
            <button
              className="icon-button"
              aria-label="Làm mới dữ liệu"
              onClick={load}
            >
              <RefreshCw size={19} />
            </button>
          </div>
          {error ? (
            <div className="form-error">
              <p>{error}</p>
              <a href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">
                Đăng nhập
              </a>{" "}
              · <button onClick={load}>Thử lại</button>
            </div>
          ) : !data ? (
            <div className="empty-state">Đang tải dữ liệu cửa hàng...</div>
          ) : (
            <>
              {tab === "overview" && (
                <>
                  <div className="admin-report-filter">
                    <label htmlFor="report-period">Thống kê theo ngày tạo đơn (giờ Việt Nam)</label>
                    <select id="report-period" value={reportDays} onChange={e => setReportDays(Number(e.target.value))}>
                      <option value={0}>Tất cả thời gian</option>
                      <option value={1}>Hôm nay</option>
                      <option value={7}>7 ngày gần nhất</option>
                      <option value={30}>30 ngày gần nhất</option>
                    </select>
                    <span role="status">{reportError?"Không tải được báo cáo":reportReady?report.pending+" đơn chờ xử lý · "+report.paid+" đơn đã thanh toán":"Đang tải số liệu toàn bộ đơn hàng…"}</span>
                    {reportError&&<button type="button" onClick={()=>setReportRetry(v=>v+1)}>Thử lại báo cáo</button>}
                    <button type="button" className="btn btn-outline small report-export" disabled={!reportReady} onClick={downloadReport}><Download size={16} /> Xuất báo cáo CSV</button>
                  </div>
                  <div className="metric-grid">
                    {[
                      [
                        ShoppingBag,
                        "Đơn hàng",
                        reportReady?report.count:"—",
                        "Đơn theo kỳ đã chọn",
                      ],
                      [
                        Package,
                        "Sản phẩm",
                        data.productSummary.count,
                        `${lowStockCount} sản phẩm dưới ngưỡng`,
                      ],
                      [
                        CalendarDays,
                        "Lịch kỹ thuật",
                        data.bookingSummary.count,
                        `${data.bookingSummary.pending} yêu cầu chờ xác nhận`,
                      ],
                      [
                        CheckCircle2,
                        "Giá trị đơn đã thanh toán",
                        reportReady?money(report.collected):"—",
                        "Theo ngày tạo đơn, không phải báo cáo dòng tiền",
                      ],
                    ].map(([Icon, label, value, note]: any) => (
                      <article key={label}>
                        <div>
                          <span>{label}</span>
                          <Icon size={19} />
                        </div>
                        <strong>{value}</strong>
                        <small>{note}</small>
                      </article>
                    ))}
                  </div>
                  <div className="admin-analytics-grid">
                    <section className="admin-panel">
                      <h3>Giá trị đơn đã thanh toán {reportDays===0?"theo tháng":"theo ngày"} tạo đơn</h3>
                      <p className="analytics-note">Giờ Việt Nam · {reportDays===0?"Toàn bộ thời gian · "+trend.length+" tháng":" "+trend.length+" ngày"} · Không phải dòng tiền thực nhận.</p>
                      {(!reportReady||trend.length===0)&&<p role="status">{reportReady?"Không có biểu đồ cho kỳ báo cáo này.":"Chưa có số liệu biểu đồ."}</p>}
                      <div className="analytics-bars" role="img" aria-label="Biểu đồ giá trị đơn đã thanh toán">
                        {trend.map(p=><div className="analytics-bar-column" key={p.day} title={p.day+": "+money(p.total)}>
                          <span className="analytics-bar" style={{height:(p.total/peak*100)+"%"}} />
                        </div>)}
                      </div>
                      <details><summary>Xem số liệu {reportDays===0?"theo tháng":"theo ngày"}</summary><table className="analytics-table"><thead><tr><th>{reportDays===0?"Tháng":"Ngày"}</th><th>Giá trị</th></tr></thead><tbody>{trend.map(p=><tr key={p.day}><td>{p.day}</td><td>{money(p.total)}</td></tr>)}</tbody></table></details>
                    </section>
                    <section className="admin-panel">
                      <h3>Cảnh báo tồn kho ({lowStockCount})</h3>
                      <label className="analytics-note">Ngưỡng cảnh báo <select value={stockThreshold} onChange={e=>setStockThreshold(Number(e.target.value))}><option value={1}>Hết hàng</option><option value={5}>Dưới 5</option><option value={10}>Dưới 10</option></select></label>
                      {lowStock.length ? <ul className="analytics-stock-list">{lowStock.slice(0,8).map(p=><li key={p.id}><span>{p.name}</span><strong>{p.stock===0?"Hết hàng":p.stock+" còn lại"}</strong></li>)}</ul> : <p>Không có sản phẩm đang bán dưới ngưỡng.</p>}
                      <button type="button" className="btn btn-outline small" onClick={()=>changeTab("products")}>Quản lý sản phẩm</button>
                    </section>
                  </div>
                  <div className="admin-overview-grid">
                    <section className="admin-panel">
                      <div className="admin-panel-head">
                        <h3>Đơn hàng gần đây</h3>
                        <button onClick={() => changeTab("orders")}>
                          Xem tất cả <ArrowRight size={14} />
                        </button>
                      </div>
                      <OrderTable
                        orders={data.orders.slice(0, 5)}
                        onAction={action}
                        busy={busy}
                        onVerify={setVerifyOrder}
                      />
                    </section>
                    <section className="admin-panel quick-panel">
                      <span className="pill">BẮT ĐẦU TẠI ĐÂY</span>
                      <h3>
                        Cửa hàng sẵn sàng
                        <br />
                        cho bước tiếp theo.
                      </h3>
                      <p>
                        Cập nhật sản phẩm và thông tin liên hệ, sau đó cấu hình
                        các dịch vụ khi bạn đã có tài khoản.
                      </p>
                      <button
                        onClick={() => {
                          changeTab("products");
                          setEdit({
                            category: "Laptop",
                            price: 1000000,
                            original_price: 1000000,
                            stock: 1,
                            active: 1,
                          });
                        }}
                      >
                        <Plus size={17} />
                        Thêm sản phẩm
                        <ArrowUpRight size={15} />
                      </button>
                      <button onClick={() => changeTab("media")}>
                        <Images size={17} />
                        Tải ảnh hàng loạt
                        <ArrowUpRight size={15} />
                      </button>
                      <button onClick={() => changeTab("settings")}>
                        <Settings size={17} />
                        Thông tin cửa hàng
                        <ArrowUpRight size={15} />
                      </button>
                    </section>
                  </div>
                  <div className="admin-panel">
                    <div className="admin-panel-head">
                      <h3>Yêu cầu kỹ thuật mới</h3>
                      <button onClick={() => changeTab("bookings")}>
                        Xem lịch kỹ thuật <ArrowRight size={14} />
                      </button>
                    </div>
                    <BookingTable
                      rows={data.bookings.slice(0, 4)}
                      onAction={action}
                      busy={busy}
                    />
                  </div>
                </>
              )}
              {tab === "products" && (
                <>
                  <div className="admin-toolbar">
                    <div className="admin-search">
                      <Search size={16} />
                      <input
                        placeholder="Tìm sản phẩm, danh mục..."
                        aria-label="Tìm sản phẩm trong quản trị"
                        value={query}
                        onChange={(e) => {setQuery(e.target.value);setListPage(1);}}
                      />
                    </div>
                    <input type="file" ref={excelInput} accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onChange={e=>{const file=e.target.files?.[0];if(file)void handleExcel(file);}} />
                    <button type="button" className="btn btn-outline small" onClick={templateXlsx}><Download size={16}/> Excel mẫu</button>
                    <button type="button" className="btn btn-outline small" disabled={busy} onClick={()=>void exportProducts()}><Download size={16}/> Xuất Excel</button>
                    <button type="button" className="btn btn-outline small" disabled={busy} onClick={()=>excelInput.current?.click()}><Plus size={16}/> Nhập Excel</button>
                    <button
                      className="btn btn-blue small"
                      onClick={() =>
                        setEdit({
                          category: "Laptop",
                          price: 1000000,
                          original_price: 1000000,
                          stock: 1,
                          active: 1,
                        })
                      }
                    >
                      <Plus size={16} />
                      Thêm sản phẩm
                    </button>
                  </div>
                  {importReport && <p className="form-note" role="status">{importReport}</p>}
                  {listControls()}
                  <div className="admin-panel table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Sản phẩm</th>
                          <th>Danh mục</th>
                          <th>Giá bán</th>
                          <th>Tồn kho</th>
                          <th>Hiển thị</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {(currentList?.rows||[]).map((p: Product) => (
                            <tr key={p.id}>
                              <td>
                                <div className="table-product">
                                  <img
                                    src={p.image || "/product-placeholder.svg"}
                                    alt=""
                                  />
                                  <span>
                                    <b>{p.name}</b>
                                    <small>{p.specs}</small>
                                  </span>
                                </div>
                              </td>
                              <td>{p.category}</td>
                              <td>
                                <b>{money(p.price)}</b>
                              </td>
                              <td>
                                <span
                                  className={`stock-label ${p.stock < 5 ? "low" : ""}`}
                                >
                                  {p.stock} còn lại
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`status ${p.active ? "completed" : "cancelled"}`}
                                >
                                  {p.active ? "Đang bán" : "Đã ẩn"}
                                </span>
                              </td>
                              <td>
                                <button
                                  className="icon-button"
                                  onClick={() => setEdit(p)}
                                  aria-label={`Sửa ${p.name}`}
                                >
                                  <Pencil size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="form-note">
                    Sản phẩm mẫu có thể sửa, thay ảnh hoặc ẩn. Không dùng giá
                    minh họa cho giao dịch thực tế.
                  </p>
                </>
              )}
              {tab === "orders" && (
                <>
                  <div className="admin-panel">
                    <div className="admin-panel-head">
                      <h3>Đơn hàng website</h3>
                      <span>Không tính đơn Haravan</span>
                    </div>
                    {listControls()}
                    {currentList&&<OrderTable orders={currentList.rows} onAction={action} busy={busy} onVerify={setVerifyOrder}/> }
                  </div>
                  <div className="admin-panel">
                    <div className="admin-panel-head">
                      <h3>
                        Đơn Haravan đã nhập ({data.externalOrders.length})
                      </h3>
                    </div>
                    {!data.externalOrders.length ? (
                      <div className="table-empty">Chưa có đơn từ Haravan.</div>
                    ) : (
                      <div className="table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Mã đơn</th>
                              <th>Khách hàng</th>
                              <th>Tổng tiền</th>
                              <th>Đồng bộ</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.externalOrders.map((row: any) => {
                              // Cô lập bản ghi Haravan lỗi, giữ các đơn hợp lệ hiển thị.
                              let o: Record<string, unknown>;
                              try {
                                const parsed = JSON.parse(row.data);
                                if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw Error("Dữ liệu đơn không hợp lệ");
                                o = parsed;
                              } catch {
                                return <tr key={row.id}><td colSpan={4}><span role="status">Không đọc được dữ liệu đơn Haravan.</span></td></tr>;
                              }
                              const label = (value: unknown) => typeof value === "string" && value.trim() ? value : typeof value === "number" && Number.isFinite(value) ? String(value) : "";
                              const billing = o.billing_address as Record<string, unknown> | null | undefined;
                              const total = typeof o.total_price === "number" || (typeof o.total_price === "string" && o.total_price.trim()) ? Number(o.total_price) : NaN;
                              return (
                                <tr key={row.id}>
                                  <td>{label(o.name) || label(o.id) || "Không rõ mã đơn"}</td>
                                  <td>
                                    {label(billing?.name) || label(o.email) || "Khách hàng"}
                                  </td>
                                  <td>{Number.isFinite(total) && total >= 0 ? money(total) : "Không rõ tổng tiền"}</td>
                                  <td>
                                    {formatHaravanSyncTime(row.synced_at)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}
              {tab === "customers" && (
                <section className="admin-panel">
                  <div className="admin-panel-head">
                    <h3>Hồ sơ khách hàng</h3>
                    <span>Tổng hợp toàn bộ đơn và lịch, theo số điện thoại hợp lệ</span>
                  </div>
                  <label className="admin-search" style={{ margin: "12px 0", maxWidth: 440 }}>
                    <Search size={16} />
                    <input
                      aria-label="Tìm khách hàng"
                      placeholder="Tìm theo tên, số điện thoại, địa chỉ"
                      value={query}
                      onChange={(e) => {setQuery(e.target.value);setListPage(1);}}
                    />
                  </label>
                  {listControls()}
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>Khách hàng</th><th>Liên hệ</th>
                        <th>Đơn hàng</th><th>Lịch kỹ thuật</th>
                        <th>Lần đặt gần nhất</th>
                      </tr></thead>
                      <tbody>
                        {(currentList?.rows||[]).map((c: any) => (
                          <tr key={c.id}>
                            <td><b>{c.name}</b></td>
                            <td><small>{c.phone}</small><small>{c.address}</small></td>
                            <td>{c.orders}</td><td>{c.bookings}</td>
                            <td>{c.last_activity ? new Date(c.last_activity).toLocaleString("vi-VN") : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="form-note">Thông tin được lưu cùng đơn hàng hoặc yêu cầu đặt lịch trong cơ sở dữ liệu, chỉ quản trị viên được xem. Số điện thoại trùng được gộp thành một hồ sơ.</p>
                </section>
              )}
              {tab === "bookings" && (
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h3>Lịch sửa chữa & lắp đặt</h3>
                    <span>Giờ Việt Nam</span>
                  </div>
                  {listControls()}
                  {currentList&&<BookingTable rows={currentList.rows} onAction={action} busy={busy}/> }
                </div>
              )}
              {tab === "media" && (
                <MediaUploader assets={data.assets} reload={load} />
              )}
              {tab === "integrations" && (
                <>
                  <div className="info-banner">
                    <Plug size={21} />
                    <div>
                      <b>Kết nối khi bạn sẵn sàng</b>
                      <p>
                        Chưa có tài khoản dịch vụ? Cửa hàng vẫn dùng COD và kho
                        ảnh tích hợp. Khóa API chỉ được cấu hình ở môi trường
                        máy chủ.
                      </p>
                    </div>
                  </div>
                  <h3 className="integration-section-heading">Thanh toán, hình ảnh và thương mại</h3>
                  <div className="integration-grid">
                    {Object.entries(providerInfo).filter(([key]) => !["viettelpost","ghn","ghtk","jnt","shopee","lazada","tiktokshop","tiki","shopify","woocommerce","sapo","kiotviet"].includes(key)).map(([key, p]) => (
                      <article
                        className="admin-panel integration-card"
                        key={key}
                      >
                        <div>
                          <span className={`provider-logo ${key}`}>
                            {key === "payos"
                              ? "P"
                              : key === "cloudinary"
                                ? "☁"
                                : "H"}
                          </span>
                          <span
                            className={`status ${data.integrations[key] ? "completed" : "pending"}`}
                          >
                            {data.integrations[key]
                              ? "Đã cấu hình"
                              : "Chưa kết nối"}
                          </span>
                        </div>
                        <h3>{p.name}</h3>
                        <p>{p.description}</p>
                        <button
                          className="btn btn-outline full"
                          onClick={() => setProvider(key)}
                        >
                          Hướng dẫn cấu hình <ArrowUpRight size={15} />
                        </button>
                        {key === "haravan" && (
                          <div className="sync-actions">
                            <button
                              disabled={busy || !data.integrations.haravan}
                              onClick={() =>
                                action("admin/sync", { resource: "products" })
                              }
                            >
                              <RefreshCw size={13} />
                              Nhập sản phẩm & tồn kho
                            </button>
                            <button
                              disabled={busy || !data.integrations.haravan}
                              onClick={() =>
                                action("admin/sync", { resource: "orders" })
                              }
                            >
                              <Download size={13} />
                              Nhập đơn hàng
                            </button>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                  <div className="admin-panel channels-panel">
                    <div>
                      <h3>Bán hàng đa nền tảng</h3>
                      <p>Thiết lập gian hàng trên các sàn thương mại điện tử và hệ thống bán hàng. Các tích hợp dưới đây là hướng dẫn cấu hình, chưa đồng bộ sản phẩm, giá, tồn kho hoặc đơn hàng nếu chưa xây dựng và cấp quyền kết nối API.</p>
                      <div className="shipping-provider-list">
                        {(["shopee","lazada","tiktokshop","tiki","shopify","woocommerce","sapo","kiotviet"] as const).map((key) => (
                          <button key={key} type="button" className="btn btn-outline small" onClick={() => setProvider(key)}>
                            {providerInfo[key].name} · {data.integrations[key] ? "Đã cấu hình biến môi trường" : "Chưa cấu hình"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="admin-panel channels-panel">
                    <div>
                      <h3>Đơn vị vận chuyển</h3>
                      <p>Hỗ trợ hướng dẫn cấu hình Viettel Post, GHN, GHTK và J&T Express. Kết nối API chỉ có hiệu lực khi tài khoản đối tác được cấp quyền và tích hợp gửi đơn được kiểm thử. Hiện chưa tạo vận đơn hoặc gọi tính phí tự động.</p>
                      <div className="shipping-provider-list">
                        {(["viettelpost","ghn","ghtk","jnt"] as const).map((key) => (
                          <button key={key} type="button" className="btn btn-outline small" onClick={() => setProvider(key)}>
                            {providerInfo[key].name} · {data.integrations[key] ? "Đã cấu hình biến môi trường" : "Chưa cấu hình"}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="admin-panel channels-panel">
                    <div>
                      <h3>Kênh tư vấn Messenger & Zalo</h3>
                      <p>
                        Thêm Facebook Page ID/username và Zalo OA ID ở phần cài
                        đặt. Nút liên hệ sẽ xuất hiện trên cửa hàng sau khi lưu.
                      </p>
                      <p>
                        Messenger dùng liên kết mở hội thoại. Zalo có liên kết
                        OA và widget khi đã có OA ID.
                      </p>
                    </div>
                    <button
                      className="btn btn-blue small"
                      onClick={() => changeTab("settings")}
                    >
                      Cấu hình kênh chat <ArrowRight size={14} />
                    </button>
                  </div>
                  <p className="form-note">
                    Kết nối sàn trực tiếp và hộp thư chat hợp nhất cần thêm tài
                    khoản đối tác, quyền API và webhook của từng nền tảng.
                    Adapter Haravan hiện nhập dữ liệu theo yêu cầu, chưa tự đồng
                    bộ hai chiều.
                  </p>
                </>
              )}
              {tab === "posts" && (
                <PostsManager
                  posts={data.posts || []}
                  assets={data.assets || []}
                  reload={load}
                />
              )}
              {tab === "payments" && (
                <PaymentSettings initial={data.payments} reload={load} />
              )}
              {tab === "settings" && (
                <SettingsForm
                  settings={data.settings}
                  save={async (body) => {
                    await action("admin/settings", body);
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>
      {edit && (
        <ProductEditor
          product={edit}
          assets={data?.assets || []}
          close={() => setEdit(null)}
          save={async (body) => {
            await api(
              edit.id ? `admin/products/${edit.id}` : "admin/products",
              body,
              edit.id ? "PATCH" : "POST",
            );
            toast.success("Đã lưu sản phẩm");
            setEdit(null);
            await load();
          }}
        />
      )}
      {verifyOrder && (
        <VerifyPayment
          order={verifyOrder}
          close={() => setVerifyOrder(null)}
          saved={async () => {
            setVerifyOrder(null);
            await load();
          }}
        />
      )}
      {provider && (
        <Dialog
          title={`Thiết lập ${providerInfo[provider].name}`}
          close={() => setProvider(null)}
        >
          <div className="provider-setup">
            <p>{providerInfo[provider].description}</p>
            <ol>
              <li>Tạo tài khoản và lấy quyền API tại nhà cung cấp.</li>
              <li>
                Đặt các biến dưới đây trong phần môi trường máy chủ (Sites
                runtime secrets hoặc .dev.vars khi chạy cục bộ).
              </li>
              <li>Triển khai lại và kiểm tra trạng thái kết nối.</li>
            </ol>
            <div className="env-keys">
              {providerInfo[provider].keys.map((k) => (
                <code key={k}>{k}</code>
              ))}
            </div>
            {provider === "payos" && (
              <p>
                Webhook:{" "}
                <code>
                  {typeof location !== "undefined" ? location.origin : ""}
                  /api/webhooks/payos
                </code>
                . Khi thử nghiệm với Site riêng tư, nhà cung cấp chưa thể gọi
                webhook từ Internet; cần cấu hình truy cập phù hợp trước khi
                nhận thanh toán thật.
              </p>
            )}
            <a
              className="btn btn-blue"
              href={providerInfo[provider].docs}
              target="_blank"
              rel="noreferrer"
            >
              Tài liệu chính thức <ExternalLink size={15} />
            </a>
          </div>
        </Dialog>
      )}
    </div>
  );
}
function OrderTable({
  orders,
  onAction,
  busy,
  onVerify,
}: {
  orders: any[];
  onVerify: (order: any) => void;
  onAction: (p: string, b: any, m?: string) => void;
  busy: boolean;
}) {
  if (!orders.length)
    return (
      <div className="table-empty">
        <ShoppingBag size={28} />
        <b>Chưa có đơn hàng</b>
        <span>Đơn đặt từ cửa hàng sẽ xuất hiện tại đây.</span>
      </div>
    );
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Đơn hàng / khách</th>
            <th>Sản phẩm</th>
            <th>Tổng tiền</th>
            <th>Thanh toán</th>
            <th>Trạng thái</th>
            <th>Cập nhật</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            // Cô lập dữ liệu lỗi theo từng đơn, không làm sập toàn bộ bảng.
            let c = { name: "Không rõ khách hàng", phone: "", address: "" };
            let items: { id: string; name: string; quantity: number }[] = [];
            let invalidItems = false;
            try {
              const parsed = JSON.parse(o.customer);
              if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                c = {
                  name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name : c.name,
                  phone: typeof parsed.phone === "string" ? parsed.phone : "",
                  address: typeof parsed.address === "string" ? parsed.address : "",
                };
              }
            } catch { /* Giữ thông tin thay thế khi JSON lỗi. */ }
            try {
              const parsed = JSON.parse(o.items);
              if (!Array.isArray(parsed)) invalidItems = true;
              else {
                items = parsed.filter((i: any) => i && typeof i.id === "string" && typeof i.name === "string" && Number.isSafeInteger(i.quantity) && i.quantity > 0);
                invalidItems = items.length !== parsed.length || items.length === 0;
              }
            } catch { invalidItems = true; }
            const next: Record<string, string[]> = {
                pending: ["processing", "cancelled"],
                processing: ["shipped", "cancelled"],
                shipped: ["completed"],
              };
            return (
              <tr key={o.id}>
                <td>
                  <b>
                    #{String(o.code).slice(-9)} · {c.name}
                  </b>
                  <small>{c.phone}</small>
                  <small>{c.address}</small>
                  <small>
                    {new Date(o.created_at).toLocaleString("vi-VN")}
                  </small>
                </td>
                <td>
                  {invalidItems && <small role="status">Dữ liệu sản phẩm không đầy đủ</small>}
                  {items.map((i) => (
                    <small key={i.id}>
                      {i.name} × {i.quantity}
                    </small>
                  ))}
                </td>
                <td>
                  <b>{money(o.total)}</b>
                </td>
                <td>
                  <span
                    className={`status ${o.payment_status === "paid" ? "completed" : "pending"}`}
                  >
                    {o.payment_status === "paid"
                      ? "Đã thanh toán"
                      : o.method === "cod"
                        ? "COD"
                        : paymentMethodName(o.method)}
                  </span>
                  {isWalletId(o.method) &&
                    o.payment_status !== "paid" &&
                    o.status !== "cancelled" && (
                      <button
                        className="verify-payment-button"
                        disabled={busy}
                        onClick={() => onVerify(o)}
                      >
                        Xác nhận sau đối soát
                      </button>
                    )}
                </td>
                <td>
                  <span className={`status ${o.status}`}>
                    {statusLabels[o.status]}
                  </span>
                </td>
                <td>
                  {next[o.status]?.length ? (
                    <select
                      aria-label={`Cập nhật đơn ${o.code}`}
                      value=""
                      disabled={busy}
                      onChange={(e) => {
                        if (e.target.value)
                          onAction(
                            `admin/orders/${o.id}`,
                            { status: e.target.value },
                            "PATCH",
                          );
                      }}
                    >
                      <option value="">Chọn thao tác</option>
                      {next[o.status]
                        .filter(
                          (s) =>
                            s !== "cancelled" || o.payment_status !== "paid",
                        )
                        .map((s) => (
                          <option value={s} key={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                    </select>
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function BookingTable({
  rows,
  onAction,
  busy,
}: {
  rows: any[];
  onAction: (p: string, b: any, m?: string) => void;
  busy: boolean;
}) {
  const [sortByDate, setSortByDate] = useState(false);
  // Chỉ sắp xếp trang hiện tại, không thay đổi dữ liệu nguồn hoặc phân trang máy chủ.
  const visibleRows = sortByDate ? [...rows].sort((a, b) => {
    const dateKey = (row: any) => typeof row?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date : "9999-99-99";
    return dateKey(a).localeCompare(dateKey(b));
  }) : rows;
  if (!rows.length)
    return (
      <div className="table-empty">
        <CalendarDays size={28} />
        <b>Chưa có yêu cầu kỹ thuật</b>
        <span>Khách có thể chọn dịch vụ và gửi lịch từ cửa hàng.</span>
      </div>
    );
  return (
    <div className="table-wrap">
      <label><input type="checkbox" checked={sortByDate} onChange={e => setSortByDate(e.target.checked)} /> Sắp xếp ngày hẹn tăng dần (trang hiện tại)</label>
      <table>
        <thead>
          <tr>
            <th>Khách hàng</th>
            <th>Dịch vụ</th>
            <th>Lịch mong muốn</th>
            <th>Ghi chú</th>
            <th>Trạng thái</th>
            <th>Cập nhật</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((b) => {
            // Một bản ghi khách hàng lỗi không được làm sập toàn bộ lịch kỹ thuật.
            let c: { name?: string; phone?: string; address?: string } = {};
            try {
              const parsed = JSON.parse(b.customer);
              if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                c = {
                  name: typeof parsed.name === "string" ? parsed.name : undefined,
                  phone: typeof parsed.phone === "string" ? parsed.phone : undefined,
                  address: typeof parsed.address === "string" ? parsed.address : undefined,
                };
              }
            } catch {
              // Giữ lịch hiển thị để quản trị viên có thể xử lý.
            }
            c.name = c.name || "Khách hàng chưa rõ";
            return (
              <tr key={b.id}>
                <td>
                  <b>{c.name}</b>
                  <small>{c.phone}</small>
                  <small>{c.address}</small>
                </td>
                <td>{services.find((s) => s.id === b.service)?.name}</td>
                <td>
                  <b>{b.date}</b>
                  <small>{b.slot}</small>
                </td>
                <td className="note-cell">{b.note || "—"}</td>
                <td>
                  <span className={`status ${b.status}`}>
                    {statusLabels[b.status]}
                  </span>
                </td>
                <td>
                  {!["completed", "cancelled"].includes(b.status) && (
                    <select
                      value=""
                      aria-label={`Cập nhật lịch của ${c.name}`}
                      disabled={busy}
                      onChange={(e) =>
                        e.target.value &&
                        onAction(
                          `admin/bookings/${b.id}`,
                          { status: e.target.value },
                          "PATCH",
                        )
                      }
                    >
                      <option value="">Thao tác</option>
                      {(b.status==="new"?["confirmed","cancelled"]:b.status==="confirmed"?["completed","cancelled"]:[])
                        .map((s) => (
                          <option key={s} value={s}>
                            {statusLabels[s]}
                          </option>
                        ))}
                    </select>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function ProductEditor({
  product,
  assets,
  close,
  save,
}: {
  product: Partial<Product>;
  assets: any[];
  close: () => void;
  save: (body: any) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [image, setImage] = useState(product.image || "");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await save({
        name: f.get("name"),
        category: f.get("category"),
        price: Number(f.get("price")),
        original_price: Number(f.get("original_price")),
        stock: Number(f.get("stock")),
        image,
        description: f.get("description"),
        specs: f.get("specs"),
        tag: f.get("tag"),
        active: f.get("active") === "on" ? 1 : 0,
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={product.id ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
      close={close}
      wide
    >
      <form className="shop-form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Tên sản phẩm
            <input name="name" required defaultValue={product.name} />
          </label>
          <label>
            Danh mục
            <select name="category" defaultValue={product.category}>
              {categories.slice(1).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-grid three">
          <label>
            Giá bán (đ)
            <input
              name="price"
              type="number"
              min="1000"
              step="1000"
              required
              defaultValue={product.price}
            />
          </label>
          <label>
            Giá niêm yết (đ)
            <input
              name="original_price"
              type="number"
              min="0"
              defaultValue={product.original_price}
            />
          </label>
          <label>
            Tồn kho
            <input
              name="stock"
              type="number"
              min="0"
              max="99999"
              required
              defaultValue={product.stock}
            />
          </label>
        </div>
        <label>
          URL ảnh
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            required
            placeholder="https://... hoặc chọn từ thư viện bên dưới"
          />
        </label>
        {assets.length > 0 && (
          <label>
            Chọn từ thư viện
            <select value="" onChange={(e) => setImage(e.target.value)}>
              <option value="">Chọn một ảnh đã tải lên</option>
              {assets.map((a) => (
                <option key={a.id} value={a.url}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="form-grid">
          <label>
            Cấu hình / đặc điểm
            <input name="specs" defaultValue={product.specs || ""} />
          </label>
          <label>
            Nhãn sản phẩm
            <input
              name="tag"
              defaultValue={product.tag || ""}
              placeholder="Mới về, Giá tốt..."
            />
          </label>
        </div>
        <label>
          Mô tả
          <textarea
            name="description"
            rows={4}
            defaultValue={product.description || ""}
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product.active === 1}
          />
          Hiển thị trên cửa hàng
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-blue" disabled={busy}>
          {busy ? "Đang lưu..." : "Lưu sản phẩm"}
          <CheckCircle2 size={16} />
        </button>
      </form>
    </Dialog>
  );
}
function SettingsForm({
  settings,
  save,
}: {
  settings: any;
  save: (body: any) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="shop-form admin-panel settings-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const body = Object.fromEntries(new FormData(e.currentTarget));
        try {
          await save({
            ...body,
            shipping: Number(body.shipping),
            freeShipping: Number(body.freeShipping),
          });
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3>Thông tin thương hiệu & liên hệ</h3>
      <div className="form-grid">
        <label>
          Tên cửa hàng
          <input
            name="brand"
            defaultValue={settings.brand}
            required
            minLength={2}
          />
        </label>
        <label>
          Điện thoại
          <input
            name="phone"
            defaultValue={settings.phone}
            placeholder="Số điện thoại thật của cửa hàng"
          />
        </label>
      </div>
      <label>
        Địa chỉ cửa hàng
        <input name="address" defaultValue={settings.address} />
      </label>
      <label>
        Khu vực cung cấp dịch vụ tại nhà
        <input name="serviceArea" defaultValue={settings.serviceArea} />
      </label>
      <h3>Kênh tư vấn</h3>
      <div className="form-grid">
        <label>
          Facebook Page ID hoặc username
          <input
            name="facebookPage"
            defaultValue={settings.facebookPage}
            placeholder="Tên trang, không nhập URL"
          />
        </label>
        <label>
          Zalo OA ID
          <input
            name="zaloOa"
            defaultValue={settings.zaloOa}
            placeholder="Chuỗi số OA ID"
          />
        </label>
      </div>
      <h3>Phí vận chuyển cố định</h3>
      <div className="form-grid">
        <label>
          Phí giao hàng (đ)
          <input
            name="shipping"
            type="number"
            min="0"
            defaultValue={settings.shipping}
          />
        </label>
        <label>
          Miễn phí từ (đ)
          <input
            name="freeShipping"
            type="number"
            min="0"
            defaultValue={settings.freeShipping}
          />
        </label>
      </div>
      <p className="form-note">
        Phí cố định được tính ở máy chủ. Chưa kết nối hãng vận chuyển để báo phí
        theo địa chỉ.
      </p>
      <button className="btn btn-blue" disabled={busy}>
        {busy ? "Đang lưu..." : "Lưu cài đặt"}
        <CheckCircle2 size={16} />
      </button>
    </form>
  );
}
