import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {cancelOwnBookingSql,bookingTransition,transitionBookingSql} from "../lib/booking-state.mjs";
const db=new DatabaseSync(":memory:");
try{
  db.exec("CREATE TABLE bookings(id TEXT PRIMARY KEY,user_id TEXT,status TEXT);INSERT INTO bookings VALUES('a','owner','new'),('b','owner','new')");
  const cancel=db.prepare(cancelOwnBookingSql),move=db.prepare(transitionBookingSql);
  assert.equal(Number(cancel.run("a","other").changes),0);
  assert.equal(Number(cancel.run("a","owner").changes),1);
  assert.equal(Number(cancel.run("a","owner").changes),0);
  assert.equal(Number(move.run("confirmed","a","new").changes),0);
  assert.equal(Number(move.run("confirmed","b","new").changes),1);
  assert.equal(Number(cancel.run("b","owner").changes),0);
  assert(bookingTransition("new","confirmed"));
  assert(bookingTransition("confirmed","completed"));
  assert(!bookingTransition("cancelled","confirmed"));
  assert(!bookingTransition("new","completed"));
  console.log("10 booking state and ownership checks passed");
}finally{db.close();}
