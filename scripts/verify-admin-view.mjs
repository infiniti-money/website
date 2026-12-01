import assert from "node:assert/strict";
const base=process.argv[2]||"http://127.0.0.1:5175";
assert.equal(new URL(base).hostname,"127.0.0.1");
const login=await fetch(base+"/signin-with-chatgpt?return_to=/",{redirect:"manual"});
const cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
assert.equal((await fetch(base+"/api/admin/view?tab=overview")).status,401);
assert.equal((await fetch(base+"/api/admin/products/export")).status,401);
async function view(tab){const r=await fetch(base+"/api/admin/view?tab="+tab,{headers:{cookie}});assert.equal(r.status,200);assert.match(r.headers.get("cache-control"),/no-store/);const v=await r.json();assert.equal(v.tab,tab);return v;}
const overview=await view("overview");
assert(overview.orders.length<=5&&overview.bookings.length<=4&&overview.products.length<=8);
assert(overview.productSummary.count>=overview.products.length);
for(const key of ["customers","assets","posts","payments","settings"])assert(!(key in overview),key);
const products=await view("products");assert(Array.isArray(products.assets));assert(!("products" in products));assert(!("orders" in products));
const customers=await view("customers");assert.deepEqual(Object.keys(customers).sort(),["bookingSummary","tab"]);
const exported=await fetch(base+"/api/admin/products/export",{headers:{cookie}});assert.equal(exported.status,200);assert.match(exported.headers.get("cache-control"),/no-store/);assert.equal((await exported.json()).products.length,overview.productSummary.count);
assert.equal((await fetch(base+"/api/admin/view?tab=invalid",{headers:{cookie}})).status,400);
console.log("PASS scoped admin payload, counts, private access and explicit full Excel export");
