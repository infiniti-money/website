import assert from "node:assert/strict";
import {isBookingRecord} from "../lib/booking-validation.mjs";
const valid={id:"booking_123",service:"computer",date:"2026-12-22",slot:"10:00–12:00",status:"confirmed",created_at:"2026-12-21T10:00:00.000Z"};
assert.equal(isBookingRecord(valid),true);
for (const status of ["new","confirmed","completed","cancelled"]) assert.equal(isBookingRecord({...valid,status}),true);
for (const service of ["computer","printer","camera","network"]) assert.equal(isBookingRecord({...valid,service}),true);
for (const slot of ["08:00–10:00","10:00–12:00","13:00–15:00","15:00–17:00"]) assert.equal(isBookingRecord({...valid,slot}),true);
for (const bad of [null,undefined,[],{}, {...valid,id:"bad\nvalue"}, {...valid,service:"unknown"}, {...valid,slot:"00:00–01:00"}, {...valid,status:"paid"}, {...valid,date:"2026-02-30"}, {...valid,date:"2026-2-3"}, {...valid,created_at:"invalid"}]) assert.equal(isBookingRecord(bad),false);
console.log("Booking payload validation checks passed");
