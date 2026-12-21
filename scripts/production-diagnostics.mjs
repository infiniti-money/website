// Phân loại lỗi HTTP; không lưu URL redirect, header thô hoặc dữ liệu khách hàng.
export function diagnose(status, expected, mimeOk, cacheOk, catalogOk=true) {
  if (!Number.isInteger(status) || status < 100 || status > 599 ||
      !Array.isArray(expected) || expected.length === 0 ||
      expected.some(code => !Number.isInteger(code) || code < 100 || code > 599) ||
      typeof mimeOk !== "boolean" || typeof cacheOk !== "boolean" ||
      typeof catalogOk !== "boolean") return "INVALID_DIAGNOSTIC_INPUT";
  if (status>=300 && status<400 && status!==304) return "BLOCKED_REDIRECT";
  if (!expected.includes(status)) return status===404?"ROUTE_NOT_FOUND":"STATUS_MISMATCH";
  if (!mimeOk) return "MIME_MISMATCH";
  if (!cacheOk) return "CACHE_POLICY";
  if (!catalogOk) return "CATALOG_CONTRACT";
  return "PASS";
}
export function hasNoStore(value) {
  if (typeof value !== "string") return false;
  const directives = [];
  let start = 0, quoted = false, escaped = false;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (escaped) { escaped = false; continue; }
    if (quoted && ch === "\\") { escaped = true; continue; }
    if (ch === '"') { quoted = !quoted; continue; }
    if (ch === "," && !quoted) {
      directives.push(value.slice(start, i).trim().toLowerCase());
      start = i + 1;
    }
  }
  if (quoted || escaped) return false;
  directives.push(value.slice(start).trim().toLowerCase());
  return directives.includes("no-store") && !directives.some(v => /^(public|s-maxage)\s*(?:=|$)/.test(v));
}
