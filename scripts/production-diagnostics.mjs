// Phân loại lỗi HTTP; không lưu URL redirect, header thô hoặc dữ liệu khách hàng.
export function diagnose(status, expected, mimeOk, cacheOk, catalogOk=true) {
  if (status>=300 && status<400) return "BLOCKED_REDIRECT";
  if (!expected.includes(status)) return status===404?"ROUTE_NOT_FOUND":"STATUS_MISMATCH";
  if (!mimeOk) return "MIME_MISMATCH";
  if (!cacheOk) return "CACHE_POLICY";
  if (!catalogOk) return "CATALOG_CONTRACT";
  return "PASS";
}
export function hasNoStore(value) {
  return value.split(",").some(v=>v.trim().toLowerCase()==="no-store");
}
