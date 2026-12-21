import assert from "node:assert/strict";
import { createDeploymentFingerprintResponse } from "../lib/deployment-fingerprint-response.mjs";

const fingerprint = {
  commitSha: "a".repeat(40),
  provider: "cloudflare-pages",
  available: true,
};
const response = createDeploymentFingerprintResponse(fingerprint);
assert.equal(response.status, 200);
assert.equal(response.headers.get("cache-control"), "no-store");
assert.equal(response.headers.get("x-content-type-options"), "nosniff");
assert.match(response.headers.get("content-type") ?? "", /^application\/json\b/i);
assert.deepEqual(await response.json(), fingerprint);

// Hợp đồng chỉ trả fingerprint đã kiểm tra; không thêm Host, URL, timestamp hay env.
const body = await createDeploymentFingerprintResponse({
  commitSha: null,
  provider: null,
  available: false,
}).json();
assert.deepEqual(Object.keys(body).sort(), ["available", "commitSha", "provider"]);
console.log("8 kiểm tra phản hồi fingerprint triển khai đạt");
