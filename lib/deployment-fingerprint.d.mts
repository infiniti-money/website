export function readDeploymentFingerprint(
  ...sources: Array<Record<string, unknown> | undefined | null>
): {
  commitSha: string | null;
  provider: string | null;
  available: boolean;
};
