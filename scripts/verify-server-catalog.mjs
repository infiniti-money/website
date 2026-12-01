import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {catalogQuery} from "../lib/catalog-query.mjs";
const db=new DatabaseSync(":memory:");
try {
  db.exec("CREATE TABLE products(id TEXT PRIMARY KEY,name TEXT,specs TEXT,category TEXT,tag TEXT,active INTEGER,stock INTEGER,price INTEGER)");
  const insert=db.prepare("INSERT INTO products VALUES(?,?,?,?,?,?,?,?)");
  insert.run("a","Điện thoại","128 GB","Điện thoại","",1,2,300);
  insert.run("b","ĐIỆN THOẠI","64 GB","Điện thoại","",1,0,200);
  insert.run("c","Điện thoại","128 GB","Điện thoại","",0,8,100);
  insert.run("d","Máy in [test]","Laser","Máy in","",1,1,100);
  insert.run("e","QA fixture","Máy in","Máy in","",1,1,100);
  insert.run("f","Điện thoại","256 GB","Điện thoại","",1,1,150);
  function find(input) {const q=catalogQuery(new URLSearchParams(input));return db.prepare("SELECT id FROM products WHERE "+q.where+" ORDER BY "+q.order+" LIMIT ? OFFSET ?").all(...q.args,24,(q.page-1)*24).map(p=>p.id);}
  assert.deepEqual(find("q=dien+thoai"),["a","b","f"]);
  assert.deepEqual(find("q=DIEN+128"),["a"]);
  assert.deepEqual(find("q=dien&stock=1"),["a","f"]);
  assert.deepEqual(find("category="+encodeURIComponent("Điện thoại")+"&sort=low"),["f","b","a"]);
  assert.deepEqual(find("q="+encodeURIComponent("[test]")),["d"]);
  assert.deepEqual(find("q=*"),[]);
  assert.deepEqual(find("q=QA+fixture&stock=1"),["e"]);
  assert.deepEqual(find("q="+encodeURIComponent("a".repeat(100))),[]);
  assert.deepEqual(find("q="+encodeURIComponent("' OR 1=1 --")),[]);
  assert.equal(catalogQuery(new URLSearchParams("page=-1")).page,1);
  assert.equal(catalogQuery(new URLSearchParams("page=2")).page,2);
  assert.deepEqual(find("page=2"),[]);
} finally {db.close();}
console.log("12 server catalog query checks passed");
