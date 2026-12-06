// Phân loại lỗi HTTP; không lưu URL redirect, header thô hoặc dữ liệu khách hàng.
export function diagnose(status, expected, mimeOk, cacheOk, catalogOk=true) {
  if (status>=300 && status<400 && status!==304) return "BLOCKED_REDIRECT";
  if (!expected.includes(status)) return status===404?"ROUTE_NOT_FOUND":"STATUS_MISMATCH";
  if (!mimeOk) return "MIME_MISMATCH";
  if (!cacheOk) return "CACHE_POLICY";
  if (!catalogOk) return "CATALOG_CONTRACT";
  return "PASS";
}
export function hasNoStore(value) {
  const directives = (value || "").split(",").map(v => v.trim().toLowerCase());
  return directives.includes("no-store") && !directives.some(v => /^(public|s-maxage)\s*(?:=|$)/.test(v));
}
