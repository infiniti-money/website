/** @typedef {{id: string, created_at: string, payment_status: string, status: string, total: number}} Order */
const dayFormat = new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit"});
/** @param {Date} date */
function vietnamDay(date) {
  const parts = dayFormat.formatToParts(date);
  return ["year","month","day"].map(type => parts.find(p => p.type === type)?.value).join("-");
}
/** Cộng doanh thu chính xác hoặc báo lỗi rõ ràng, không trả số liệu sai. @param {number} a @param {number} b */
function addRevenue(a, b) {
  if (b > Number.MAX_SAFE_INTEGER - a) throw new RangeError("Tổng doanh thu vượt giới hạn số nguyên an toàn");
  return a + b;
}
/** @param {Order[]} orders @param {number} days @param {Date} now */
export function summarizeOrders(orders, days = 0, now = new Date()) {
  // Chỉ chấp nhận kỳ nguyên không âm; kỳ không hợp lệ trả báo cáo rỗng thay vì mở rộng phạm vi.
  if (!Number.isSafeInteger(days) || days < 0 || !Number.isFinite(now.getTime())) return {count:0, paid:0, pending:0, collected:0};
  const today = vietnamDay(now);
  const startDate = new Date(now.getTime() - Math.max(0, days - 1) * 86400000);
  if (!Number.isFinite(startDate.getTime())) return {count:0, paid:0, pending:0, collected:0};
  const start = vietnamDay(startDate);
  const seen = new Set();
  let count = 0, paid = 0, pending = 0, collected = 0;
  for (const order of orders) {
    // Bỏ bản ghi lỗi trước khi khử trùng lặp để không làm hỏng toàn bộ báo cáo.
    if (!order || typeof order.id !== "string" || !order.id.trim()) continue;
    if (seen.has(order.id)) continue;
    if (days > 0) {
      // Chỉ nhận thời điểm có múi giờ rõ ràng để kỳ báo cáo không phụ thuộc trình duyệt.
      if (typeof order.created_at !== "string" || !/(Z|[+-]\d{2}:\d{2})$/i.test(order.created_at)) continue;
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
      if (!Number.isSafeInteger(order.total) || order.total < 0) throw new RangeError("Giá trị đơn đã thanh toán không hợp lệ");
      collected = addRevenue(collected, order.total);
    } else if (order.status === "pending") pending++;
  }
  return {count, paid, pending, collected};
}

/** @param {{count:number, paid:number, pending:number, collected:number}} report @param {number} days */
export function reportCsv(report, days) {
  if (!Number.isSafeInteger(report.collected) || report.collected < 0) throw new RangeError("Doanh thu không hợp lệ để xuất CSV");
  if (!Number.isSafeInteger(days) || days < 0) throw new RangeError("Kỳ báo cáo không hợp lệ để xuất CSV");
  const period = days === 0 ? "Tất cả" : days === 1 ? "Hôm nay" : `${days} ngày`;
  // Chỉ xuất nhãn cố định và số tổng hợp; không có dữ liệu cá nhân hay ô nhập tự do.
  const number = (/** @type {number} */ n) => {
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError("Số liệu báo cáo không hợp lệ để xuất CSV");
    return n;
  };
  // Các nhóm đơn loại trừ nhau; phép trừ tránh tràn khi kiểm tra tổng.
  if (number(report.paid) > number(report.count) || number(report.pending) > report.count - report.paid) {
    throw new RangeError("Số lượng đơn theo trạng thái không nhất quán");
  }
  return "\uFEFF" + [
    ["Kỳ báo cáo theo ngày tạo đơn", "Số đơn", "Đơn đã thanh toán", "Đơn chờ xử lý", "Giá trị đơn đã thanh toán (VND)"],
    [period, number(report.count), number(report.paid), number(report.pending), number(report.collected)],
  ].map(row => row.join(",")).join("\r\n") + "\r\n";
}

/** @param {Order[]} orders @param {number} days @param {Date} now */
export function dailyPaidTrend(orders, days = 7, now = new Date()) {
  // Không tạo điểm biểu đồ từ ngày lỗi hoặc ngày nằm ngoài miền Date.
  if (!Number.isFinite(now.getTime())) return [];
  // Kỳ "Tất cả" dùng nhóm tháng để biểu đồ phản ánh toàn bộ phạm vi báo cáo mà không tạo một cột cho từng ngày.
  if (days === 0) {
    const monthFormat = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit"});
    const byMonth = new Map();
    const seenAll = new Set();
    let collectedAll = 0;
    for (const o of orders) {
      if (!o || typeof o.id !== "string" || !o.id.trim() || seenAll.has(o.id)) continue;
      if (typeof o.created_at !== "string" || !/(Z|[+-]\\d{2}:\\d{2})$/i.test(o.created_at)) continue;
      const date = new Date(o.created_at);
      if (!Number.isFinite(date.getTime())) continue;
      seenAll.add(o.id);
      if (o.status === "cancelled" || o.payment_status !== "paid") continue;
      if (!Number.isSafeInteger(o.total) || o.total < 0) throw new RangeError("Giá trị đơn đã thanh toán không hợp lệ");
      collectedAll = addRevenue(collectedAll, o.total);
      const month = monthFormat.format(date);
      const current = byMonth.get(month) || 0;
      byMonth.set(month, addRevenue(current, o.total));
    }
    return [...byMonth].sort(([a],[b])=>a.localeCompare(b)).map(([day,total])=>({day,total}));
  }
  // Giới hạn số điểm để tránh cấp phát quá mức; kỳ ngoài phạm vi không được đổi ngầm thành 7 ngày.
  if (!Number.isSafeInteger(days) || days < 1 || days > 366) return [];
  const size = days;
  if (!Number.isFinite(new Date(now.getTime() - (size - 1) * 86400000).getTime())) return [];
  const points = Array.from({length:size}, (_, i) => ({day:vietnamDay(new Date(now.getTime()-(size-1-i)*86400000)),total:0}));
  const byDay = new Map(points.map(p=>[p.day,p]));
  const seen=new Set();
  let collected = 0;
  for (const o of orders) {
    if (!o || typeof o.id !== "string" || !o.id.trim()) continue;
    if (seen.has(o.id)) continue;
    if (typeof o.created_at !== "string" || !/(Z|[+-]\d{2}:\d{2})$/i.test(o.created_at)) continue;
    const date=new Date(o.created_at);
    if(!Number.isFinite(date.getTime())) continue;
    const point=byDay.get(vietnamDay(date));
    if (!point) continue;
    seen.add(o.id);
    if (o.status !== "cancelled" && o.payment_status === "paid") {
      if (!Number.isSafeInteger(o.total) || o.total < 0) throw new RangeError("Giá trị đơn đã thanh toán không hợp lệ");
      // Bảo vệ tổng toàn kỳ, kể cả khi từng ngày vẫn nằm trong miền số an toàn.
      collected = addRevenue(collected, o.total);
      point.total = addRevenue(point.total, o.total);
    }
  }
  return points;
}
/** @param {import("./catalog").Product[]} products @param {number} threshold */
export function lowStockProducts(products, threshold = 5) {
  // Giữ cảnh báo tồn kho khi ngưỡng nhập không hợp lệ; không chấp nhận NaN hoặc Infinity.
  const limit = Number.isSafeInteger(threshold) && threshold >= 0 ? threshold : 5;
  return products.filter(p=>p != null && typeof p.id === "string" && p.id.trim().length > 0 && p.active===1 && Number.isSafeInteger(p.stock) && p.stock>=0 && p.stock<limit)
    .sort((a,b)=>a.stock-b.stock || a.id.localeCompare(b.id));
}
