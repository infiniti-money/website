/** @typedef {{id: string, created_at: string, payment_status: string, status: string, total: number}} Order */
const dayFormat = new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit"});
/** @param {Date} date */
function vietnamDay(date) {
  const parts = dayFormat.formatToParts(date);
  return ["year","month","day"].map(type => parts.find(p => p.type === type)?.value).join("-");
}
/** @param {Order[]} orders @param {number} days @param {Date} now */
export function summarizeOrders(orders, days = 0, now = new Date()) {
  const today = vietnamDay(now);
  const start = vietnamDay(new Date(now.getTime() - Math.max(0, days - 1) * 86400000));
  const seen = new Set();
  let count = 0, paid = 0, pending = 0, collected = 0;
  for (const order of orders) {
    if (seen.has(order.id)) continue;
    if (days > 0) {
      // Only accept explicit timestamps, so browser timezone cannot change period membership.
      if (!/(Z|[+-]\d{2}:\d{2})$/i.test(order.created_at)) continue;
      const date = new Date(order.created_at);
      if (!Number.isFinite(date.getTime())) continue;
      const day = vietnamDay(date);
      if (day < start || day > today) continue;
    }
    seen.add(order.id);
    count++;
    if (order.status === "cancelled") continue;
    if (order.payment_status === "paid") {
      paid++;
      if (Number.isSafeInteger(order.total) && order.total >= 0) collected += order.total;
    } else if (order.status === "pending") pending++;
  }
  return {count, paid, pending, collected};
}

/** @param {{count:number, paid:number, pending:number, collected:number}} report @param {number} days */
export function reportCsv(report, days, trend = []) {
  const period = days === 1 ? "Hôm nay" : days === 7 ? "7 ngày" : days === 30 ? "30 ngày" : "Tất cả";
  // Chỉ xuất nhãn cố định và số tổng hợp; không có dữ liệu cá nhân hay ô nhập tự do.
  const number = (/** @type {number} */ n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const summary = [
    ["Kỳ báo cáo theo ngày tạo đơn", "Số đơn", "Đơn đã thanh toán", "Đơn chờ xử lý", "Giá trị đơn đã thanh toán (VND)"],
    [period, number(report.count), number(report.paid), number(report.pending), number(report.collected)],
  ].map(row => row.join(",")).join("\r\n");
  const daily = Array.isArray(trend)
    ? trend.filter(point => point && typeof point.day === "string" && /^\\d{4}-\\d{2}-\\d{2}$/.test(point.day))
      .map(point => [point.day, number(point.total)].join(","))
    : [];
  const detail = daily.length
    ? "\r\n" + [["Chi tiết ngày (giờ Việt Nam)", "Giá trị đơn đã thanh toán (VND)"], ...daily].map(row => row.join(",")).join("\r\n")
    : "";
  return "\uFEFF" + summary + detail + "\r\n";
}

/** @param {Order[]} orders @param {number} days @param {Date} now */
export function dailyPaidTrend(orders, days = 7, now = new Date()) {
  const size = days === 1 ? 1 : days === 30 ? 30 : 7;
  const points = Array.from({length:size}, (_, i) => ({day:vietnamDay(new Date(now.getTime()-(size-1-i)*86400000)),total:0}));
  const byDay = new Map(points.map(p=>[p.day,p]));
  const seen=new Set();
  for (const o of orders) {
    if (seen.has(o.id) || o.status==="cancelled" || o.payment_status!=="paid" || !Number.isSafeInteger(o.total) || o.total<0) continue;
    if (!/(Z|[+-]\d{2}:\d{2})$/i.test(o.created_at)) continue;
    const date=new Date(o.created_at);
    if(!Number.isFinite(date.getTime())) continue;
    const point=byDay.get(vietnamDay(date));
    if(point){point.total+=o.total;seen.add(o.id);}
  }
  return points;
}
/** @param {import("./catalog").Product[]} products @param {number} threshold */
export function lowStockProducts(products, threshold = 5) {
  return products.filter(p=>p.active===1 && Number.isSafeInteger(p.stock) && p.stock>=0 && p.stock<threshold)
    .sort((a,b)=>a.stock-b.stock || a.id.localeCompare(b.id));
}
