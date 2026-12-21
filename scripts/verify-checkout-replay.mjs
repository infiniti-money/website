import assert from "node:assert/strict";
import {matchesCheckout} from "../lib/checkout-replay.mjs";
const request={method:"cod",customer:{name:"QA",phone:"0900000000",address:"Fixture"},items:[{id:"a",quantity:2},{id:"b",quantity:1}]};
const order={method:"cod",customer:JSON.stringify(request.customer),items:JSON.stringify([{id:"b",quantity:1,price:100},{id:"a",quantity:2,price:200}])};
assert(matchesCheckout(order,request));
assert(matchesCheckout(order,{...request,items:[{id:"a",quantity:1},{id:"b",quantity:1},{id:"a",quantity:1}]}));
assert(!matchesCheckout(order,{...request,method:"payos"}));
assert(!matchesCheckout(order,{...request,customer:{...request.customer,address:"Elsewhere"}}));
assert(!matchesCheckout(order,{...request,items:[{id:"a",quantity:1}]}));
assert(!matchesCheckout({...order,items:"broken"},request));
assert(!matchesCheckout({...order,customer:"null"},request));
const huge=Number.MAX_SAFE_INTEGER;
const overflow=[{id:"a",quantity:huge},{id:"a",quantity:1}];
const hugeOrder={...order,items:JSON.stringify(overflow)};
assert(!matchesCheckout(hugeOrder,{...request,items:overflow}));
assert(!matchesCheckout(hugeOrder,{...request,items:[{id:"a",quantity:huge},{id:"a",quantity:2}]}));
assert(matchesCheckout({...order,items:JSON.stringify([{id:"a",quantity:huge}])},{...request,items:[{id:"a",quantity:huge-1},{id:"a",quantity:1}]}));
for(const items of [[],[{id:"",quantity:1}],[{id:"  ",quantity:1}],[null]]){
  assert(!matchesCheckout({...order,items:JSON.stringify(items)},{...request,items}));
}
for(const customer of [{},{name:1,phone:2,address:3},[]]){
  assert(!matchesCheckout({...order,customer:JSON.stringify(customer)},{...request,customer}));
}
for(const method of [undefined,null,"","  ",123]){
  assert(!matchesCheckout({...order,method},{...request,method}));
}
for(const k of ["name","phone","address"]){
  for(const value of ["","  "]){
    const customer={...request.customer,[k]:value};
    assert(!matchesCheckout({...order,customer:JSON.stringify(customer)},{...request,customer}));
  }
}
assert(!matchesCheckout(order,{...request,customer:Object.create(request.customer)}));
assert(!matchesCheckout(order,{...request,customer:Object.assign(Object.create({name:request.customer.name}),{phone:request.customer.phone,address:request.customer.address})}));
for(const item of [Object.create({id:"a",quantity:2}),Object.assign(Object.create({id:"a"}),{quantity:2}),Object.assign(Object.create({quantity:2}),{id:"a"}),Object.assign([],{id:"a",quantity:2})]){
  assert(!matchesCheckout(order,{...request,items:[item,{id:"b",quantity:1}]}));
}
assert(matchesCheckout(order,{...request,items:[Object.assign(Object.create(null),{id:"a",quantity:2}),{id:"b",quantity:1}]}));
assert(!matchesCheckout(order,Object.create(request)));
assert(!matchesCheckout(Object.create(order),request));
assert(!matchesCheckout(order,Object.assign([],request)));
assert(!matchesCheckout(Object.assign([],order),request));
const crossOverflow=[{id:"a",quantity:huge},{id:"b",quantity:1}];
assert(!matchesCheckout({...order,items:JSON.stringify(crossOverflow)},{...request,items:crossOverflow}));
const crossSafe=[{id:"a",quantity:huge-1},{id:"b",quantity:1}];
assert(matchesCheckout({...order,items:JSON.stringify(crossSafe)},{...request,items:crossSafe}));
// ID sản phẩm có khoảng trắng đầu/cuối phải bị từ chối, tránh hai khóa tương đương bị tách đôi.
for(const id of [" a","a "," a "]){
  const padded=[{id,quantity:1}];
  assert(!matchesCheckout({...order,items:JSON.stringify(padded)},{...request,items:padded}));
  assert(!matchesCheckout(order,{...request,items:padded}));
}

 // Phương thức thanh toán có khoảng trắng biên không được tự chuẩn hóa khi đối chiếu replay.
for(const method of [" cod","cod "," cod "," payos","payos "]){
  assert(!matchesCheckout({...order,method},{...request,method}));
}

const invalidQuantities=[0,-1,1.5,Number.MAX_SAFE_INTEGER+1,Number.POSITIVE_INFINITY,Number.NaN];
for(const quantity of invalidQuantities){
  const invalid=[{id:"a",quantity}];
  assert(!matchesCheckout({...order,items:JSON.stringify(invalid)},{...request,items:invalid}),`Từ chối quantity không an toàn trong dữ liệu đã lưu: ${String(quantity)}`);
  assert(!matchesCheckout(order,{...request,items:invalid}),`Từ chối quantity không an toàn trong yêu cầu: ${String(quantity)}`);
}
const exponentOverflow=[{id:"a",quantity:Infinity}];
assert(!matchesCheckout({...order,items:'[{"id":"a","quantity":1e309}]'},{...request,items:exponentOverflow}),"JSON exponent vượt miền số hữu hạn phải bị từ chối");
assert(!matchesCheckout({...order,items:"[]"},{...request,items:{id:"a",quantity:1}}),"Yêu cầu items không phải mảng phải bị từ chối");
assert(!matchesCheckout({...order,items:"null"},{...request,items:request.items}),"Dữ liệu items đã lưu không phải mảng phải bị từ chối");
console.log("58 ca kiểm thử đối chiếu checkout đạt");

