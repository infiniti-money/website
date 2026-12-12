import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const manifest=JSON.parse(readFileSync(new URL("../public/manifest.webmanifest",import.meta.url),"utf8"));
assert.equal(manifest.scope,"/");
assert.equal(manifest.display,"standalone");
const handlers={};
let offlineResponse;
let cacheFailure=false;
let keyFailure=true;
let claimed=0;
const deleted=[];
vm.runInNewContext(readFileSync(new URL("../public/service-worker.js",import.meta.url),"utf8"),{self:{clients:{claim:async()=>{claimed++;}},location:{origin:"https://example.test"},addEventListener:(name,fn)=>{handlers[name]=fn;}},URL,Response,fetch:async()=>{throw Error("offline");},caches:{keys:async()=>{if(keyFailure)throw Error("keys unavailable");return ["infiniti-offline-v1","infiniti-offline-v0","infiniti-offline-v2","unrelated"];},delete:async key=>{deleted.push(key);if(key.endsWith("v1"))throw Error("delete unavailable");return true;},match:async()=>{if(cacheFailure)throw Error('cache unavailable');return offlineResponse?.clone();}}});
function request(path,method="GET",mode="navigate"){let result;handlers.fetch({request:{url:"https://example.test"+path,method,mode},respondWith:r=>{result=r;}});return result;}
for(const path of ["/admin","/api/orders","/?order=123","/?service=camera","/signin-with-chatgpt","/bai-viet?q=abc","/lich-ky-thuat","/api/bookings","/api/admin/report","/?product=abc"])assert.equal(request(path),undefined,path);
assert.equal(request("/","POST"),undefined);
assert.equal(request("/","GET","cors"),undefined);
assert.equal((await request("/")).status,503);
assert.equal((await request("/dich-vu")).status,503);
offlineResponse=new Response("<p>offline fixture</p>");
const offline=await request("/");
assert.equal(offline.status,503);
assert.equal(offline.headers.get("cache-control"),"no-store");
assert.equal(offline.headers.get("x-robots-tag"),"noindex");
assert.match(await offline.text(),/offline fixture/);
cacheFailure=true;
const unavailable=await request("/");
assert.equal(unavailable.status,503);
assert.equal(unavailable.headers.get("cache-control"),"no-store");
assert.equal(unavailable.headers.get("x-robots-tag"),"noindex");
assert.match(await unavailable.text(),/Mất kết nối/);
async function activate(){let pending;handlers.activate({waitUntil:p=>{pending=p;}});await pending;}
await activate();
assert.equal(claimed,1);
keyFailure=false;
await activate();
assert.equal(claimed,2);
assert.deepEqual(deleted,["infiniti-offline-v1","infiniti-offline-v0"]);
console.log("PWA manifest, private route and offline response checks passed");

 // Kiểm thử install độc lập: chỉ lưu HTML tĩnh hợp lệ, không gửi thông tin xác thực.
const workerSource=readFileSync(new URL("../public/service-worker.js",import.meta.url),"utf8");
async function checkInstall(response,{failPut=false,failOpen=false,expected=0}={}){
  let install, pending, writes=0, attempts=0;
  vm.runInNewContext(workerSource,{
    self:{addEventListener:(name,fn)=>{if(name==="install")install=fn;}},
    Response,
    fetch:async(url,options)=>{
      assert.equal(url,"/offline.html");
      assert.equal(options.credentials,"omit");
      assert.equal(options.redirect,"error");
      return response;
    },
    caches:{open:async name=>{
      assert.equal(name,"infiniti-offline-v2");
      if(failOpen)throw Error("open unavailable");
      return {put:async(key,value)=>{
        attempts++;
        assert.equal(key,"/offline.html");
        assert.match(await value.text(),/INFINITI_OFFLINE_V1/);
        if(failPut)throw Error("put unavailable");
        writes++;
      }};
    }}
  });
  install({waitUntil:p=>{pending=p;}});
  await pending;
  assert.equal(writes,expected);
  assert.equal(attempts,failPut?1:expected);
}
const marker="<!-- INFINITI_OFFLINE_V1 -->";
const html={"Content-Type":"text/html"};
await checkInstall(new Response(marker,{headers:html}),{expected:1});
await checkInstall(new Response(marker,{status:503,headers:html}));
await checkInstall(new Response(marker,{headers:{"Content-Type":"text/plain"}}));
await checkInstall(new Response("<p>invalid</p>",{headers:html}));
await checkInstall(new Response(marker,{headers:html}),{failPut:true});
await checkInstall(new Response(marker,{headers:html}),{failOpen:true});
console.log("PWA install: six regression scenarios passed");
