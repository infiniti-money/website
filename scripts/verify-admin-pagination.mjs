import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {adminListQuery} from "../lib/admin-list-query.mjs";
import {isValidAdminPage} from "../lib/admin-list-contract.mjs";
const validPage = {rows:Array.from({length:25},(_,i)=>({id:String(i)})),count:26,page:1,pages:2};
assert.equal(isValidAdminPage(validPage),true);
assert.equal(isValidAdminPage({...validPage,page:2,rows:[{id:"25"}]}),true);
assert.equal(isValidAdminPage({rows:[],count:0,page:1,pages:1}),true);
for (const invalid of [
  {...validPage,count:-1},
  {...validPage,count:NaN},
  {...validPage,page:0},
  {...validPage,page:3},
  {...validPage,pages:0},
  {...validPage,pages:3},
  {...validPage,rows:Array.from({length:26},()=>({}))},
  {...validPage,rows:null},
  null,
  [],
]) assert.equal(isValidAdminPage(invalid),false);
console.log("10 admin response contract checks passed");
const db=new DatabaseSync(":memory:");
try{
  for(const table of ["orders","bookings"]){
    db.exec("CREATE TABLE "+table+"(id TEXT PRIMARY KEY,status TEXT,created_at TEXT)");
    const add=db.prepare("INSERT INTO "+table+" VALUES(?,?,?)");
    for(let i=0;i<253;i++)add.run(String(i).padStart(3,"0"),i%2?"completed":table==="orders"?"pending":"new","2026-12-01T00:00:00Z");
    const q=adminListQuery(table,new URLSearchParams("page=2&status=completed"));
    assert.equal(db.prepare(q.countSql).get(...q.args).n,126);
    const rows=db.prepare(q.listSql).all(...q.args,q.size,(q.page-1)*q.size);
    assert.equal(rows.length,25);
    assert.equal(rows[0].id,"201");
    assert.equal(new Set(rows.map(r=>r.id)).size,25);
  }
  assert.equal(adminListQuery("orders",new URLSearchParams("status=invalid")),null);
  assert.throws(()=>adminListQuery("orders;DROP TABLE orders",new URLSearchParams()));
  console.log("10 paginated admin list checks passed");
}finally{db.close();}
