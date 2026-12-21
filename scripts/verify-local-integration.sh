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

node --input-type=module -e 'import assert from "node:assert/strict";const r=await fetch("http://127.0.0.1:5175/api/deployment");assert.equal(r.status,200);assert.match(r.headers.get("cache-control")||"",/no-store/i);const v=await r.json();assert.equal(typeof v.available,"boolean");if(v.available)assert.match(v.commitSha,/^[a-f0-9]{40}$/);else assert.equal(v.commitSha,null);console.log("PASS deployment fingerprint route, validated SHA and no-store");'

pnpm test:commerce
pnpm test:content-wallets
pnpm test:service-article
pnpm test:seo

node scripts/verify-booking-history.mjs http://127.0.0.1:5175

node --input-type=module -e 'import assert from "node:assert/strict";const base="http://127.0.0.1:5175";for(const path of ["/api/admin/report","/api/orders","/api/bookings"]){const r=await fetch(base+path);assert.equal(r.status,401);assert.match(r.headers.get("cache-control"),/no-store/);}const login=await fetch(base+"/signin-with-chatgpt?return_to=/",{redirect:"manual"});const cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");const r=await fetch(base+"/api/admin/report?days=7",{headers:{cookie}});assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/no-store/);const data=await r.json();assert.equal(data.days,7);assert.equal(data.trend.length,7);console.log("PASS full dataset admin report and private API cache guards");'

node --input-type=module -e 'import assert from "node:assert/strict";const base="http://127.0.0.1:5175";for(const type of ["orders","bookings"]){const path="/api/admin/"+type+"/page";assert.equal((await fetch(base+path)).status,401);const login=await fetch(base+"/signin-with-chatgpt?return_to=/",{redirect:"manual"});const cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");const r=await fetch(base+path+"?page=999",{headers:{cookie}});assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/no-store/);const v=await r.json();assert(v.rows.length<=25);assert.equal(v.page,v.pages);assert.equal((await fetch(base+path+"?status=invalid",{headers:{cookie}})).status,400);}console.log("PASS authenticated server pagination for orders and bookings");'

node --input-type=module -e 'import assert from "node:assert/strict";const base="http://127.0.0.1:5175";const login=await fetch(base+"/signin-with-chatgpt?return_to=/",{redirect:"manual"});const cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");for(const type of ["products","customers"]){const path="/api/admin/"+type+"/page";assert.equal((await fetch(base+path)).status,401);const r=await fetch(base+path,{headers:{cookie}});assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/no-store/);const v=await r.json();assert(v.rows.length<=25);assert(v.count>=v.rows.length);}console.log("PASS private product and customer pagination");'

node scripts/verify-admin-view.mjs http://127.0.0.1:5175
node scripts/verify-browser.mjs http://127.0.0.1:5175
