import assert from "node:assert/strict";
import {commitStoredAsset} from "../lib/r2-asset-commit.mjs";

const events=[];
const result=await commitStoredAsset({
  put:async()=>events.push("put"),
  persist:async()=>{events.push("persist");return "saved";},
  rollback:async()=>events.push("delete"),
});
assert.equal(result,"saved");
assert.deepEqual(events,["put","persist"]);

const metadataError=new Error("D1 insert failed");
events.length=0;
await assert.rejects(commitStoredAsset({
  put:async()=>events.push("put"),
  persist:async()=>{events.push("persist");throw metadataError;},
  rollback:async()=>events.push("delete"),
}),error=>error===metadataError);
assert.deepEqual(events,["put","persist","delete"]);

const putError=new Error("R2 put failed");
events.length=0;
await assert.rejects(commitStoredAsset({
  put:async()=>{events.push("put");throw putError;},
  persist:async()=>events.push("persist"),
  rollback:async()=>events.push("delete"),
}),error=>error===putError);
assert.deepEqual(events,["put","delete"]);

const original=new Error("D1 write failed");
const cleanup=new Error("R2 delete failed");
let reported;
await assert.rejects(commitStoredAsset({
  put:async()=>{},
  persist:async()=>{throw original;},
  rollback:async()=>{throw cleanup;},
  onRollbackError:error=>{reported=error;},
}),error=>error===original);
assert.equal(reported,cleanup);

const noRollbackError=new Error("storage failed");
await assert.rejects(commitStoredAsset({
  put:async()=>{throw noRollbackError;},
  persist:async()=>assert.fail("Không được ghi metadata sau khi put lỗi"),
}),error=>error===noRollbackError);


const loggerFailure=new Error("Logger unavailable");
const originalAfterLoggerFailure=new Error("D1 metadata failed");
await assert.rejects(commitStoredAsset({
  put:async()=>{},
  persist:async()=>{throw originalAfterLoggerFailure;},
  rollback:async()=>{throw cleanup;},
  onRollbackError:()=>{throw loggerFailure;},
}),error=>error===originalAfterLoggerFailure);

console.log("6 kiểm tra bù trừ R2/D1 đạt");
