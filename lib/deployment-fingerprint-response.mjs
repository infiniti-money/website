/** Tạo phản hồi fingerprint tối thiểu, không phản chiếu Host hoặc dữ liệu request. */
export function createDeploymentFingerprintResponse(fingerprint) {
  return Response.json(fingerprint, {
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
