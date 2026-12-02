import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
import {performance} from "node:perf_hooks";
import {catalogQuery} from "../lib/catalog-query.mjs";
import {adminListQuery} from "../lib/admin-list-query.mjs";
import {reportWindow} from "../lib/admin-report-query.mjs";
const db=new DatabaseSync(":memory:");
try{
 const migrations=new URL("../drizzle/",import.meta.url);
 for(const f of readdirSync(migrations).filter(f=>/^0.*\.sql$/.test(f)).sort())db.exec(readFileSync(new URL(f,migrations),"utf8"));
 db.exec("BEGIN");
 const order=db.prepare("INSERT INTO orders(id,user_id,request_key,code,customer,items,subtotal,shipping,total,method,status,payment_status,created_at) VALUES(?,?,?,?,?,'[]',100,0,100,'cod',?,?,?)");
 const booking=db.prepare("INSERT INTO bookings(id,user_id,customer,service,date,slot,note,status,created_at) VALUES(?,?,?,'camera','2026-12-02','08:00–10:00','',?,?)");
 const product=db.prepare("INSERT INTO products(id,name,category,price,original_price,stock,image,description,specs,tag,active) VALUES(?,?,?,?,?,?,'','','16 GB','',?)");
 for(let i=0;i<12000;i++){
  const id="qa-"+i,owner="fixture-"+(i%100),date=new Date(Date.UTC(2026,0,1)+i*864000).toISOString();
  order.run(id,owner,id,i+1,"{}",i%7===0?"pending":"completed",i%7===0?"unpaid":"paid",date);
  booking.run(id,owner,"{}",i%7===0?"new":"completed",date);
  product.run(id,"Điện thoại "+i,i%3===0?"Điện thoại":"Laptop",1000+i,1000+i,i%5,i%11===0?0:1);
 }
 db.exec("COMMIT");
 const cat=catalogQuery(new URLSearchParams("q=dien+thoai&category="+encodeURIComponent("Điện thoại")+"&stock=1&sort=low"));
 const report=reportWindow(7,new Date("2026-04-30T00:00:00Z"));
 const list=adminListQuery("orders",new URLSearchParams("status=pending"));
 const workloads=[
  {name:"owner orders",sql:"SELECT id FROM orders WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 25",args:["fixture-9"],index:"idx_orders_owner_recent"},
  {name:"owner bookings",sql:"SELECT id FROM bookings WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 25",args:["fixture-9"],index:"idx_bookings_owner_recent"},
  {name:"admin orders",sql:list.listSql,args:[...list.args,25,0],index:"idx_orders_status_recent"},
  {name:"report",sql:report.reportSql,args:report.args,index:"idx_orders_report_day"},
  {name:"catalog",sql:"SELECT id FROM products WHERE "+cat.where+" ORDER BY "+cat.order+" LIMIT 24",args:cat.args,index:"idx_products_active_category_price"}
 ];
 function measure(w){
  const stmt=db.prepare(w.sql), samples=[];
  let rows;
  for(let i=0;i<6;i++){const t=performance.now();rows=stmt.all(...w.args);samples.push(performance.now()-t);}
  samples.sort((a,b)=>a-b);
  return {rows,ms:samples[3],plan:db.prepare("EXPLAIN QUERY PLAN "+w.sql).all(...w.args).map(x=>x.detail).join(" | ")};
 }
 const before=workloads.map(measure);
 const ddl=readFileSync(new URL("../ops/d1/indexes-staged.sql",import.meta.url),"utf8");
 db.exec(ddl);db.exec(ddl);
 const after=workloads.map(measure);
 for(let i=0;i<workloads.length;i++){
  assert.deepEqual(after[i].rows,before[i].rows,workloads[i].name);
  assert(after[i].plan.includes(workloads[i].index),after[i].plan);
  console.log(JSON.stringify({fixture:12000,query:workloads[i].name,before_ms:Number(before[i].ms.toFixed(3)),after_ms:Number(after[i].ms.toFixed(3)),plan:after[i].plan}));
 }
 assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
 db.exec(readFileSync(new URL("../ops/d1/indexes-rollback.sql",import.meta.url),"utf8"));
 assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'").get().n,0);
 for(let i=0;i<workloads.length;i++)assert.deepEqual(measure(workloads[i]).rows,before[i].rows);
 console.log("PASS staged indexes, query plans, identical results, integrity and rollback; no production access");
}finally{db.close();}
