// Phân loại lỗi HTTP; không lưu URL redirect, header thô hoặc dữ liệu khách hàng.
export function diagnose(status, expected, mimeOk, cacheOk, catalogOk=true) {
  // Kiểm tra hợp đồng đầu vào trước khi gọi includes() để smoke không bị dừng
  // bởi cấu hình sai hoặc giá trị không phải HTTP status.
  if (!Number.isInteger(status) || status < 100 || status > 599) return "INVALID_STATUS";
  if (!Array.isArray(expected) || expected.length === 0 ||
      !expected.every(value => Number.isInteger(value) && value >= 100 && value <= 599)) {
    return "INVALID_EXPECTATION";
  }
  if (typeof mimeOk !== "boolean" || typeof cacheOk !== "boolean" || typeof catalogOk !== "boolean") {
    return "INVALID_DIAGNOSTIC_INPUT";
  }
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

/** Chỉ ghi metadata định tuyến không nhạy cảm; tuyệt đối không đọc cookie hoặc authorization. */
export function safeResponseHeaders(headers) {
  const read = name => {
    try {
      const value = headers?.get?.(name);
      return typeof value === "string" ? value.slice(0, 256) : "";
    } catch {
      return "";
    }
  };
  return {
    contentType: read("content-type"),
    cacheControl: read("cache-control"),
    server: read("server"),
    cfRay: read("cf-ray"),
  };
}
