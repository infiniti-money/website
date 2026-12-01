// GET chỉ đọc; không đăng nhập, không theo redirect, không xuất nội dung riêng tư.
import assert from "node:assert/strict";
const input=process.argv[2];assert(input,"Provide production origin explicitly");
const origin=new URL(input);assert(origin.protocol==="https:"&&!origin.username&&!origin.password&&origin.pathname==="/"&&!origin.search&&!origin.hash,"HTTPS origin only");
const checks=[
  ["/",200,/text\/html/],["/san-pham",200,/text\/html/],["/dich-vu",200,/text\/html/],
  ["/bai-viet",200,/text\/html/],["/lich-ky-thuat",200,/text\/html/],
  ["/robots.txt",200,/text\/plain/],["/sitemap.xml",200,/xml/],
  ["/manifest.webmanifest",200,/json|manifest/],["/service-worker.js",200,/javascript/],
  ["/api/catalog/page?page=1",200,/json/],
  ["/api/orders",[401,403],/json/],["/api/bookings",[401,403],/json/],
  ["/api/admin/report",[401,403],/json/],["/api/admin/orders/page",[401,403],/json/],
  ["/api/admin/bookings/page",[401,403],/json/],
  ["/api/admin/products/page",[401,403],/json/],["/api/admin/customers/page",[401,403],/json/],
];
let failures=0,redirects=0;
for(const [path,status,type] of checks){
  try{
    const r=await fetch(new URL(path,origin),{redirect:"manual",signal:AbortSignal.timeout(12000)});
    const expected=Array.isArray(status)?status:[status];
    let ok=expected.includes(r.status)&&type.test(r.headers.get("content-type")||"");
    if(Array.isArray(status))ok=ok&&/no-store/i.test(r.headers.get("cache-control")||"");
    if(path.startsWith("/api/catalog/page")&&ok){
      const body=await r.json();ok=Array.isArray(body.products)&&body.products.length<=24&&body.products.every(p=>p.active===1)&&/no-store/i.test(r.headers.get("cache-control")||"");
    }else await r.body?.cancel();
    if(!ok)failures++;
    const redirect=r.status>=300&&r.status<400;
    if(redirect)redirects++;
    console.log(ok?"PASS":redirect?"BLOCKED_REDIRECT":"FAIL",path,r.status);
  }catch(error){failures++;console.log("FAIL",path,error instanceof Error?error.name:"request error");}
}
console.log("Smoke: "+(checks.length-failures)+"/"+checks.length+"; redirects not followed: "+redirects);
console.log("Read-only HTTP evidence; not proof of deployed SHA, backup or authenticated access.");
if(failures)process.exitCode=1;
