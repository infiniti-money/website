import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const manifest=JSON.parse(readFileSync(new URL("../public/manifest.webmanifest",import.meta.url),"utf8"));
assert.equal(manifest.scope,"/");
assert.equal(manifest.display,"standalone");
const handlers={};
vm.runInNewContext(readFileSync(new URL("../public/service-worker.js",import.meta.url),"utf8"),{self:{location:{origin:"https://example.test"},addEventListener:(name,fn)=>{handlers[name]=fn;}},URL,Response,fetch:async()=>{throw Error("offline");},caches:{match:async()=>undefined}});
function request(path,method="GET",mode="navigate"){let result;handlers.fetch({request:{url:"https://example.test"+path,method,mode},respondWith:r=>{result=r;}});return result;}
for(const path of ["/admin","/api/orders","/?order=123","/?service=camera","/signin-with-chatgpt","/bai-viet?q=abc"])assert.equal(request(path),undefined,path);
assert.equal(request("/","POST"),undefined);
assert.equal(request("/","GET","cors"),undefined);
assert.equal((await request("/")).status,503);
assert.equal((await request("/dich-vu")).status,503);
console.log("12 PWA manifest and safe offline routing checks passed");
