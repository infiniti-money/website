import assert from "node:assert/strict";
import {DatabaseSync, backup} from "node:sqlite";
import {mkdtempSync, rmSync, readFileSync, readdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const dir=mkdtempSync(join(tmpdir(),"infiniti-restore-"));
let source, restored;
try {
  source=new DatabaseSync(join(dir,"source.sqlite"));
  const migrations=new URL("../drizzle/",import.meta.url);
  for(const file of readdirSync(migrations).filter(p=>/^0.*\.sql$/.test(p)).sort()) source.exec(readFileSync(new URL(file,migrations),"utf8"));
  source.exec("INSERT INTO products(id,name,category,price,original_price,stock,image,description,specs,tag,active) VALUES('qa','QA','Phụ kiện',100000,100000,2,'','','','',1)");
  const items=JSON.stringify([{id:"qa",price:100000,quantity:1}]);
  source.prepare("INSERT INTO orders(id,user_id,request_key,code,customer,items,subtotal,shipping,total,method,status,payment_status,created_at) VALUES('o','fixture','r',1,'{}',?,100000,0,100000,'cod','pending','unpaid','2026-12-02T00:00:00Z')").run(items);
  const copy=join(dir,"backup.sqlite");
  await backup(source,copy);
  restored=new DatabaseSync(copy);
  assert.equal(restored.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
  assert.equal(restored.prepare("SELECT stock FROM products WHERE id='qa'").get().stock,1);
  assert.equal(restored.prepare("SELECT COUNT(*) AS n FROM orders").get().n,1);
  restored.exec("UPDATE orders SET status='cancelled' WHERE id='o'");
  assert.equal(restored.prepare("SELECT stock FROM products WHERE id='qa'").get().stock,2);
  assert.equal(source.prepare("SELECT stock FROM products WHERE id='qa'").get().stock,1);
  console.log("5 SQLite backup/restore rehearsal checks passed; fixture data only.");
} finally { restored?.close(); source?.close(); rmSync(dir,{recursive:true,force:true}); }
