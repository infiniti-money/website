import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {reportWindow,fillTrend} from "../lib/admin-report-query.mjs";
const db=new DatabaseSync(":memory:");
try{
  db.exec("CREATE TABLE orders(id TEXT PRIMARY KEY,created_at TEXT,status TEXT,payment_status TEXT,total INTEGER)");
  const insert=db.prepare("INSERT INTO orders VALUES(?,?,?,?,?)");
  for(let i=0;i<250;i++)insert.run(String(i),"2026-12-01T17:00:00Z","completed","paid",100);
  insert.run("older","2026-12-01T16:59:59Z","completed","paid",100);
  insert.run("cancel","2026-12-02T00:00:00Z","cancelled","paid",500);
  insert.run("pending","2026-12-02T00:00:00Z","pending","unpaid",400);
  const now=new Date("2026-12-02T03:00:00Z");
  const q=reportWindow(1,now), result=db.prepare(q.reportSql).get(...q.args);
  assert.deepEqual({...result},{count:252,paid:250,pending:1,collected:25000});
  const all=reportWindow(0,now);
  assert.deepEqual({...db.prepare(all.reportSql).get()},{count:253,paid:251,pending:1,collected:25100});
  const trend=fillTrend(db.prepare(all.trendSql).all(all.start,all.today),0,now);
  assert.equal(trend.length,7);
  assert.deepEqual(trend.slice(-2),[{day:"2026-12-01",total:100},{day:"2026-12-02",total:25000}]);
  console.log("4 full dataset admin report checks passed (253 orders)");
}finally{db.close();}
