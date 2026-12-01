#!/usr/bin/env bash
set -euo pipefail

# Only a fresh GitHub-hosted runner checkout: never overwrite a developer DB.
if [[ "${GITHUB_ACTIONS:-}" != "true" || "${RUNNER_ENVIRONMENT:-}" != "github-hosted" ]]; then
  echo "Chỉ chạy trên GitHub-hosted runner tạm thời."
  exit 1
fi
if [[ -e .wrangler/state ]]; then
  echo "Từ chối ghi vào trạng thái D1/R2 đã tồn tại."
  exit 1
fi
if [[ -e .dev.vars || -e .env || -e .env.local ]]; then
  echo "Từ chối chạy khi có cấu hình môi trường cục bộ."
  exit 1
fi

mkdir -p .sites-runtime
for migration in drizzle/0*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB \
    --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration"
done

pnpm exec vite dev --host 127.0.0.1 --port 5175 --strictPort > .sites-runtime/integration-preview.log 2>&1 &
preview_pid=$!
cleanup() { code=$?; kill "$preview_pid" 2>/dev/null || true; wait "$preview_pid" 2>/dev/null || true; if [[ "$code" != 0 ]]; then tail -n 100 .sites-runtime/integration-preview.log; fi; }
trap cleanup EXIT
ready=0
for attempt in {1..90}; do
  if ! kill -0 "$preview_pid" 2>/dev/null; then
    tail -n 80 .sites-runtime/integration-preview.log
    exit 1
  fi
  if curl --silent --fail --max-time 2 http://127.0.0.1:5175/robots.txt >/dev/null; then
    ready=1
    break
  fi
  sleep 2
done
if [[ "$ready" != 1 ]]; then
  tail -n 80 .sites-runtime/integration-preview.log
  exit 1
fi

pnpm test:commerce
pnpm test:content-wallets
pnpm test:service-article
pnpm test:seo

node scripts/verify-booking-history.mjs http://127.0.0.1:5175

node scripts/verify-browser.mjs http://127.0.0.1:5175
