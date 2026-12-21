import assert from "node:assert/strict";
import {diagnose,hasNoStore,safeResponseHeaders} from "./production-diagnostics.mjs";
for (const [args,want] of [
 [[302,[200],false,false],"BLOCKED_REDIRECT"],
 [[304,[200],false,false],"STATUS_MISMATCH"],
 [[304,[304],true,true],"PASS"],
 [[404,[200],false,false],"ROUTE_NOT_FOUND"],
 [[500,[200],true,true],"STATUS_MISMATCH"],
 [[401,[401,403],false,true],"MIME_MISMATCH"],
 [[403,[401,403],true,false],"CACHE_POLICY"],
 [[200,[200],true,true,false],"CATALOG_CONTRACT"],
 [[200,[200],true,true],"PASS"],
 [[401,[401,403],true,true],"PASS"]
]) assert.equal(diagnose(...args),want);
for(const [value,want] of [["private, no-store",true],["NO-STORE",true],["x-no-store",false],["no-store=1",false],["",false]]) assert.equal(hasNoStore(value),want);
for (const [value,want] of [["no-store",true],["private, NO-STORE",true],["no-store, public",false],["no-store, s-maxage=0",false],["no-store, S-MAXAGE = 60",false],[null,false],["private",false]]) assert.equal(hasNoStore(value),want);
for (const [value,want] of [["private=\"foo,no-store,bar\"",false],["no-store, private=\"foo,public,bar\"",true],["no-store, private=\"foo,s-maxage=60,bar\"",true],["no-store, private=\"foo\\\",public,bar\"",true],["no-store, private=\"unterminated",false],["private=\"foo,bar\", no-store, public",false]]) assert.equal(hasNoStore(value),want);
for (const [args,want] of [
 [[0,[200],true,true],"INVALID_STATUS"],
 [[99,[200],true,true],"INVALID_STATUS"],
 [[600,[200],true,true],"INVALID_STATUS"],
 [["200",[200],true,true],"INVALID_STATUS"],
 [[200,null,true,true],"INVALID_EXPECTATION"],
 [[200,[],true,true],"INVALID_EXPECTATION"],
 [[200,[0],true,true],"INVALID_EXPECTATION"],
 [[200,[200,500.5],true,true],"INVALID_EXPECTATION"],
 [[200,[200],"yes",true],"INVALID_DIAGNOSTIC_INPUT"],
 [[200,[200],true,1],"INVALID_DIAGNOSTIC_INPUT"],
 [[200,[200],true,true,null],"INVALID_DIAGNOSTIC_INPUT"]
]) assert.equal(diagnose(...args),want);
console.log("39 kiểm tra hợp đồng Diagnostics đạt");

const safeHeaders=safeResponseHeaders(new Headers({
  "content-type":"application/json",
  "cache-control":"private, no-store",
  "server":"cloudflare",
  "cf-ray":"trace-123",
  "set-cookie":"session=must-not-appear",
  "authorization":"Bearer must-not-appear"
}));
assert.deepEqual(safeHeaders,{contentType:"application/json",cacheControl:"private, no-store",server:"cloudflare",cfRay:"trace-123"});
assert(!JSON.stringify(safeHeaders).includes("must-not-appear"));
assert.deepEqual(safeResponseHeaders(null),{contentType:"",cacheControl:"",server:"",cfRay:""});
assert.equal(safeResponseHeaders(new Headers({"content-type":"x".repeat(300)})).contentType.length,256);
console.log("4 kiểm tra metadata phản hồi an toàn đạt");
