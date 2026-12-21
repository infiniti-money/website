// GET chỉ đọc; không đăng nhập, không theo redirect, không xuất nội dung riêng tư.
import assert from "node:assert/strict";
import {diagnose,hasNoStore} from "./production-diagnostics.mjs";
const input=process.argv[2];assert(input,"Provide production origin explicitly");
const origin=new URL(input);assert(origin.protocol==="https:"&&!origin.username&&!origin.password&&origin.pathname==="/"&&!origin.search&&!origin.hash,"HTTPS origin only");
const checks=[
  ["/",200,/text\/html/],["/san-pham",200,/text\/html/],["/dich-vu",200,/text\/html/],
  ["/bai-viet",200,/text\/html/],["/lich-ky-thuat",200,/text\/html/],
  ["/robots.txt",200,/text\/plain/],["/sitemap.xml",200,/xml/],
  ["/manifest.webmanifest",200,/json|manifest/],["/service-worker.js",200,/javascript/],
  ["/api/catalog/page?page=1",200,/json/],["/api/deployment",200,/json/],
  ["/api/orders",[401,403],/json/],["/api/bookings",[401,403],/json/],
  ["/api/admin/report",[401,403],/json/],["/api/admin/orders/page",[401,403],/json/],
  ["/api/admin/bookings/page",[401,403],/json/],
  ["/api/admin/products/page",[401,403],/json/],["/api/admin/customers/page",[401,403],/json/],
];
let failures=0,redirects=0;
const results=[];
for(const [path,status,type] of checks){
  try{
    const r=await fetch(new URL(path,origin),{redirect:"manual",signal:AbortSignal.timeout(12000)});
    const expected=Array.isArray(status)?status:[status];
    const mimeOk=type.test(r.headers.get("content-type")||"");
    const cacheOk=!(Array.isArray(status)||path.startsWith("/api/catalog/page")||path==="/api/deployment")||hasNoStore(r.headers.get("cache-control")||"");
    let catalogOk=true;
    const ok=expected.includes(r.status)&&mimeOk&&cacheOk;
    if(path==="/api/deployment"&&ok){
      try {
        const body=await r.json();
        const sha=typeof body?.commitSha==="string"&&/^[a-f0-9]{40}$/i.test(body.commitSha);
        const expected=process.env.EXPECTED_DEPLOYMENT_SHA;
        catalogOk=body?.available===true&&sha&&(!expected||body.commitSha.toLowerCase()===expected.toLowerCase());
      } catch { catalogOk=false; }
    }else if(path.startsWith("/api/catalog/page")&&ok){
      try { const body=await r.json(); catalogOk=Array.isArray(body?.products)&&body.products.length<=24&&body.products.every(p=>p?.active===1); } catch { catalogOk=false; }
    }else await r.body?.cancel();
    const reason=diagnose(r.status,expected,mimeOk,cacheOk,catalogOk);
    if(reason!=="PASS")failures++;
    results.push({path,status:r.status,reason});
    const redirect=r.status>=300&&r.status<400;
    if(redirect)redirects++;
    console.log(reason,path,r.status);
  }catch(error){failures++;results.push({path,reason:"REQUEST_ERROR"});console.log("FAIL",path,error instanceof Error?error.name:"request error");}
}
console.log("Smoke: "+(checks.length-failures)+"/"+checks.length+"; redirects not followed: "+redirects);
console.log("Read-only HTTP evidence; not proof of deployed SHA, backup or authenticated access.");
console.log(JSON.stringify({total:checks.length,passed:checks.length-failures,results}));
if(failures)process.exitCode=1;
