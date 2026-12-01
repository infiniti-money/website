import { env } from "cloudflare:workers";
import { catalogQuery } from "./catalog-query.mjs";
import { readBoundedJson, RequestBodyError } from "./request-body.mjs";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import {
  defaults,
  sampleProducts,
  type Product,
  type ShopSettings,
} from "./catalog";
export const db = () => {
  if (!env.DB) throw new Error("Cơ sở dữ liệu chưa được kết nối.");
  return env.DB;
};
export const runtime = () => env as unknown as Record<string, string>;
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function user() {
  const u = await getChatGPTUser();
  if (!u) throw new HttpError(401, "Vui lòng đăng nhập để tiếp tục.");
  return u;
}
export async function admin() {
  const u = await user();
  await db()
    .prepare("INSERT OR IGNORE INTO settings (key,value) VALUES ('owner',?)")
    .bind(u.userId)
    .run();
  const owner = await db()
    .prepare("SELECT value FROM settings WHERE key='owner'")
    .first<{ value: string }>();
  if (owner?.value !== u.userId)
    throw new HttpError(403, "Tài khoản không có quyền quản trị.");
  return u;
}
export async function seedCatalog() {
  const count = await db()
    .prepare("SELECT COUNT(*) AS n FROM products")
    .first<{ n: number }>();
  if (count?.n === 0)
    await db().batch(
      sampleProducts.map((p) =>
        db()
          .prepare(
            "INSERT OR IGNORE INTO products (id,name,category,price,original_price,stock,image,description,specs,tag,active) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
          )
          .bind(
            p.id,
            p.name,
            p.category,
            p.price,
            p.original_price,
            p.stock,
            p.image,
            p.description,
            p.specs,
            p.tag,
            p.active,
          ),
      ),
    );
}
export async function shopSettings(): Promise<ShopSettings> {
  const row = await db()
    .prepare("SELECT value FROM settings WHERE key='shop'")
    .first<{ value: string }>();
  return { ...defaults, ...(row ? JSON.parse(row.value) : {}) };
}
export async function catalog() {
  await seedCatalog();
  return (
    await db()
      .prepare("SELECT * FROM products WHERE active=1 ORDER BY rowid")
      .all<Product>()
  ).results;
}
export function integrations() {
  const e = runtime();
  return {
    payos: !!(e.PAYOS_CLIENT_ID && e.PAYOS_API_KEY && e.PAYOS_CHECKSUM_KEY),
    cloudinary: !!(
      e.CLOUDINARY_CLOUD_NAME &&
      e.CLOUDINARY_API_KEY &&
      e.CLOUDINARY_API_SECRET
    ),
    haravan: !!e.HARAVAN_ACCESS_TOKEN,
    shopee: !!(e.SHOPEE_PARTNER_ID && e.SHOPEE_PARTNER_KEY && e.SHOPEE_SHOP_ID),
    lazada: !!(e.LAZADA_APP_KEY && e.LAZADA_APP_SECRET),
    tiktokshop: !!(e.TIKTOK_SHOP_APP_KEY && e.TIKTOK_SHOP_APP_SECRET),
    tiki: !!e.TIKI_API_TOKEN,
    shopify: !!(e.SHOPIFY_SHOP_DOMAIN && e.SHOPIFY_ADMIN_ACCESS_TOKEN),
    woocommerce: !!(e.WOOCOMMERCE_STORE_URL && e.WOOCOMMERCE_CONSUMER_KEY && e.WOOCOMMERCE_CONSUMER_SECRET),
    sapo: !!(e.SAPO_API_KEY && e.SAPO_API_SECRET),
    kiotviet: !!(e.KIOTVIET_CLIENT_ID && e.KIOTVIET_CLIENT_SECRET && e.KIOTVIET_RETAILER),
    viettelpost: !!(e.VIETTELPOST_USERNAME && e.VIETTELPOST_PASSWORD),
    ghn: !!(e.GHN_TOKEN && e.GHN_SHOP_ID),
    ghtk: !!e.GHTK_TOKEN,
    jnt: !!(e.JNT_CUSTOMER_CODE && e.JNT_API_KEY),
    r2: !!env.BUCKET,
  };
}
export async function jsonBody(req: Request) {
  try {
    return await readBoundedJson(req);
  } catch (error) {
    if (error instanceof RequestBodyError) throw new HttpError(error.status, error.message);
    throw error;
  }
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin)
    throw new HttpError(403, "Nguồn yêu cầu không hợp lệ.");
}
export const now = () => new Date().toISOString();

export async function catalogPage(params: URLSearchParams) {
  await seedCatalog();
  const query = catalogQuery(params), size = 24;
  const count = (await db().prepare("SELECT COUNT(*) AS n FROM products WHERE " + query.where).bind(...query.args).first<{n:number}>())?.n || 0;
  const pages = Math.max(1, Math.ceil(count / size));
  const page = Math.min(query.page,pages);
  const products = (await db().prepare("SELECT * FROM products WHERE " + query.where + " ORDER BY " + query.order + " LIMIT ? OFFSET ?").bind(...query.args,size,(page-1)*size).all<Product>()).results;
  return {products,count,page,pages};
}

export async function catalogCounts() {
  await seedCatalog();
  const rows=(await db().prepare("SELECT category,COUNT(*) AS n FROM products WHERE active=1 GROUP BY category").all<{category:string;n:number}>()).results;
  return Object.fromEntries(rows.map(row=>[row.category,row.n]));
}
export async function catalogByIds(ids:string[]) {
  const unique=[...new Set(ids)].filter(id=>id.length>0&&id.length<=160).slice(0,40);
  if(!unique.length)return [];
  return (await db().prepare("SELECT * FROM products WHERE active=1 AND id IN ("+unique.map(()=>"?").join(",")+")").bind(...unique).all<Product>()).results;
}
