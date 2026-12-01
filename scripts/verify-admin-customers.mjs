import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {adminListQuery} from "../lib/admin-list-query.mjs";
const db=new DatabaseSync(":memory:");
try{
  db.exec("CREATE TABLE products(id TEXT PRIMARY KEY,name TEXT,category TEXT,specs TEXT); CREATE TABLE orders(id TEXT PRIMARY KEY,customer TEXT,created_at TEXT); CREATE TABLE bookings(id TEXT PRIMARY KEY,customer TEXT,created_at TEXT)");
  const add=db.prepare("INSERT INTO products VALUES(?,?,?,?)"),order=db.prepare("INSERT INTO orders VALUES(?,?,?)"),booking=db.prepare("INSERT INTO bookings VALUES(?,?,?)");
  for(let i=0;i<253;i++){
    add.run(String(i),"QA product "+i,"Laptop","16 GB");
    order.run(String(i),JSON.stringify({name:"Khach "+i,phone:"090"+String(i).padStart(7,"0"),address:"Fixture"}),"2026-12-01T00:00:00Z");
  }
  booking.run("b",JSON.stringify({name:"Latest",phone:"+84900000000",address:"New fixture"}),"2026-12-02T00:00:00Z");
  order.run("bad","{broken","2026-12-02T00:00:00Z");
  function list(type,q){const p=adminListQuery(type,new URLSearchParams(q));return {count:db.prepare(p.countSql).get(...p.args).n,rows:db.prepare(p.listSql).all(...p.args,p.size,(p.page-1)*p.size)};}
  assert.equal(list("products","page=2").count,253);
  assert.equal(list("products","page=2").rows.length,25);
  assert.equal(list("products","q=QA+product+252").rows[0].id,"252");
  assert.equal(list("customers","page=1").count,253);
  assert.equal(list("customers","page=1").rows.length,25);
  const found=list("customers","q=0900000000").rows[0];
  assert.equal(found.name,"Latest");assert.equal(found.orders,1);assert.equal(found.bookings,1);
  assert.equal(list("customers","q="+encodeURIComponent("' OR 1=1 --")).count,0);
  console.log("9 product and full customer pagination checks passed");
}finally{db.close();}
