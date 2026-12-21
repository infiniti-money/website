import { env } from "cloudflare:workers";
import { readDeploymentFingerprint } from "@/lib/deployment-fingerprint.mjs";
import { createDeploymentFingerprintResponse } from "@/lib/deployment-fingerprint-response.mjs";

export const dynamic = "force-dynamic";

export function GET() {
  const bindings = env as unknown as Record<string, unknown>;
  const processBindings = typeof process === "undefined" ? {} : process.env;
  const fingerprint = readDeploymentFingerprint(bindings, processBindings);
  return createDeploymentFingerprintResponse(fingerprint);
}
