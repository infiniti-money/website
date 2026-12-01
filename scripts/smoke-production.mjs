// Kiểm tra GET không xác thực, không thay đổi dữ liệu. Không theo redirect.
import assert from "node:assert/strict";
const input=process.argv[2];assert(input,"Provide production origin explicitly");
const origin=new URL(input);assert(origin.protocol==="https:" && !origin.username && !origin.password && origin.pathname==="/" && !origin.search && !origin.hash,"HTTPS origin only");
let failures=0;
for(const path of ["/","/dich-vu","/bai-viet","/robots.txt","/sitemap.xml","/manifest.webmanifest","/api/orders","/api/bookings","/api/admin/report"]){
  try {
    const r=await fetch(new URL(path,origin),{redirect:"manual",signal:AbortSignal.timeout(15000)});
    const expected=path.startsWith("/api/")?[401,403]:[200];
    const ok=expected.includes(r.status);
    if(!ok) failures++;
    console.log(ok?"PASS":"FAIL",path,r.status);
    await r.body?.cancel();
  } catch(error){failures++;console.log("FAIL",path,String(error));}
}
if(failures)process.exitCode=1;
