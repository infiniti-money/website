const COMMIT_SHA = /^[a-f0-9]{40}$/i;
const CANDIDATES = [
  ["CF_PAGES_COMMIT_SHA", "cloudflare-pages"],
  ["VERCEL_GIT_COMMIT_SHA", "vercel"],
  ["GITHUB_SHA", "github-actions"],
  ["SOURCE_VERSION", "source-version"],
  ["COMMIT_SHA", "commit-sha"],
];

/**
 * Return only a validated public commit identifier. Never serialize the full
 * runtime environment: it may contain credentials and service bindings.
 */
export function readDeploymentFingerprint(...sources) {
  for (const [key, provider] of CANDIDATES) {
    for (const source of sources) {
      const value = source && typeof source === "object" ? source[key] : undefined;
      if (typeof value === "string" && COMMIT_SHA.test(value.trim())) {
        return { commitSha: value.trim().toLowerCase(), provider, available: true };
      }
    }
  }
  return { commitSha: null, provider: null, available: false };
}
