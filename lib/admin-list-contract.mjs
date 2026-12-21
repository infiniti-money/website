// Hợp đồng phân trang dùng chung ở giao diện quản trị.
/** @typedef {{rows: unknown[], count: number, page: number, pages: number}} AdminPageResponse */
/** @param {unknown} value @returns {value is AdminPageResponse} */
export function isValidAdminPage(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const page = /** @type {AdminPageResponse} */ (value);
  return Array.isArray(page.rows)
    && Number.isSafeInteger(page.count) && page.count >= 0
    && Number.isSafeInteger(page.page) && page.page >= 1
    && Number.isSafeInteger(page.pages) && page.pages >= 1
    && page.page <= page.pages
    && page.pages === Math.max(1, Math.ceil(page.count / 25))
    && page.rows.length <= 25;
}
