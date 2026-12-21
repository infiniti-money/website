// Hợp đồng phản hồi báo cáo quản trị; từ chối dữ liệu biểu đồ không khớp tổng hợp.
export function isValidAdminReport(value, expectedDays) {
  if (!value || typeof value !== "object" || Array.isArray(value) || value.days !== expectedDays) return false;
  if (!Number.isSafeInteger(expectedDays) || expectedDays < 0 || expectedDays > 366) return false;
  const report = value.report;
  if (!report || typeof report !== "object" || Array.isArray(report)) return false;
  const fields = ["count", "paid", "pending", "collected"];
  if (!fields.every((key) => Number.isSafeInteger(report[key]) && report[key] >= 0)) return false;
  if (report.paid > report.count || report.pending > report.count - report.paid) return false;
  if (!Array.isArray(value.trend) || value.trend.length > 366) return false;
  if (expectedDays > 0 && value.trend.length !== expectedDays) return false;
  let total = 0;
  let previous = "";
  for (const point of value.trend) {
    if (!point || typeof point !== "object" || Array.isArray(point) || typeof point.day !== "string" || !Number.isSafeInteger(point.total) || point.total < 0) return false;
    const pattern = expectedDays === 0 ? /^(\d{4})-(\d{2})$/ : /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = pattern.exec(point.day);
    if (!match || point.day <= previous) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = match[3] === undefined ? 1 : Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return false;
    if (point.total > Number.MAX_SAFE_INTEGER - total) return false;
    total += point.total;
    previous = point.day;
  }
  // Biểu đồ cùng kỳ phải đối soát chính xác với tổng doanh thu đã thanh toán.
  return total === report.collected;
}
