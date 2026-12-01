export class RequestBodyError extends Error {
  /** @param {number} status @param {string} message */
  constructor(status, message) { super(message); this.status = status; }
}
/** @param {Request} request @param {number} limit */
export async function readBoundedJson(request, limit = 100000) {
  const length = request.headers.get("content-length");
  if (length !== null && Number(length) > limit)
    throw new RequestBodyError(413, "Dữ liệu quá lớn.");
  if (!request.body) throw new RequestBodyError(400, "JSON không hợp lệ.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal:true});
  let bytes = 0, text = "";
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        try { await reader.cancel(); } catch {}
        throw new RequestBodyError(413, "Dữ liệu quá lớn.");
      }
      text += decoder.decode(value, {stream:true});
    }
    text += decoder.decode();
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof RequestBodyError) throw error;
    throw new RequestBodyError(400, "JSON không hợp lệ.");
  } finally {
    reader.releaseLock();
  }
}
