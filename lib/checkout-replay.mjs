/** @param {{id:string,quantity:number}[]} items */
function quantities(items){
  const map=new Map();
  for(const item of items){
    if(typeof item.id!=="string"||!Number.isSafeInteger(item.quantity)||item.quantity<1)throw Error("Invalid cart");
    const total=(map.get(item.id)||0)+item.quantity;
    if(!Number.isSafeInteger(total))throw Error("Invalid cart total");
    map.set(item.id,total);
  }
  return JSON.stringify([...map.entries()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));
}
/** @param {{method:unknown,customer:unknown,items:unknown}} order @param {{method:string,customer:{name:string,phone:string,address:string},items:{id:string,quantity:number}[]}} request */
export function matchesCheckout(order,request){
  try{
    if(order.method!==request.method||typeof order.customer!=="string"||typeof order.items!=="string")return false;
    const c=JSON.parse(order.customer),items=JSON.parse(order.items);
    return ["name","phone","address"].every(k=>c[k]===request.customer[/** @type {"name"|"phone"|"address"} */(k)])&&Array.isArray(items)&&quantities(items)===quantities(request.items);
  }catch{return false;}
}
