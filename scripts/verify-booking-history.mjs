import assert from "node:assert/strict";
const base=process.argv[2]||"http://127.0.0.1:5175";
assert(["localhost","127.0.0.1"].includes(new URL(base).hostname));
assert.equal((await fetch(base+"/api/bookings")).status,401);
const login=await fetch(base+"/signin-with-chatgpt?return_to=/",{redirect:"manual"});
const cookie=login.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
assert(cookie);
const headers={cookie,origin:base,"Content-Type":"application/json"};
const payload={customer:{name:"Khách QA",phone:"0900000000",address:"Địa chỉ kiểm thử local"},service:"camera",date:new Date(Date.now()+86400000).toISOString().slice(0,10),slot:"08:00–10:00",note:"Fixture local"};
const response=await fetch(base+"/api/bookings",{method:"POST",headers,body:JSON.stringify(payload)});
assert.equal(response.status,201);
const {id}=await response.json();
try{
  const list=await fetch(base+"/api/bookings",{headers:{cookie}});
  assert.equal(list.status,200);
  assert.match(list.headers.get("cache-control"),/no-store/);
  const {bookings}=await list.json(), row=bookings.find(b=>b.id===id);
  assert(row);
  assert.equal(row.status,"new");
  assert.equal(row.service,"camera");
  for(const key of ["customer","note","user_id"]) assert(!(key in row));
  const page=await fetch(base+"/lich-ky-thuat",{headers:{cookie}});
  assert.equal(page.status,200);
  assert((await page.text()).includes("Lịch kỹ thuật"));
  const cancelPath=base+"/api/bookings/"+id;
  const patch=(url,headers)=>fetch(url,{method:"PATCH",headers,body:JSON.stringify({status:"cancelled"})});
  assert.equal((await patch(cancelPath,{"Content-Type":"application/json"})).status,401);
  assert.equal((await patch(base+"/api/bookings/nonexistent",headers)).status,409);
  assert.equal((await patch(cancelPath,headers)).status,200);
  assert.equal((await patch(cancelPath,headers)).status,409);
  const latest=await (await fetch(base+"/api/bookings",{headers:{cookie}})).json();
  assert.equal(latest.bookings.find(b=>b.id===id).status,"cancelled");
  assert.equal((await fetch(base+"/api/admin/bookings/"+id,{method:"PATCH",headers,body:JSON.stringify({status:"confirmed"})})).status,409);
  console.log("PASS authenticated booking history, privacy, no-store, cancellation and closed-state guards");
}finally{
  await fetch(base+"/api/admin/bookings/"+id,{method:"PATCH",headers,body:JSON.stringify({status:"cancelled"})});
}
