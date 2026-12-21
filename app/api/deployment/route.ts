import { env } from "cloudflare:workers";
import { readDeploymentFingerprint } from "@/lib/deployment-fingerprint.mjs";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const bindings = env as unknown as Record<string, unknown>;
  const processBindings = typeof process === "undefined" ? {} : process.env;
  const fingerprint = readDeploymentFingerprint(bindings, processBindings);

  return Response.json(
    {
      ...fingerprint,
      hostname: new URL(request.url).host,
      observedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
