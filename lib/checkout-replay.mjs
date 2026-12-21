/** @param {{id:string,quantity:number}[]} items */
function quantities(items){
  if(!Array.isArray(items)||items.length===0)throw Error("Invalid cart");
  const map=new Map();
  let cartTotal=0;
  for(const item of items){
    if(!item||typeof item!=="object"||Array.isArray(item)||!Object.hasOwn(item,"id")||!Object.hasOwn(item,"quantity")||typeof item.id!=="string"||item.id.trim()===""||item.id.trim()!==item.id||!Number.isSafeInteger(item.quantity)||item.quantity<1)throw Error("Invalid cart");
    // Tổng toàn giỏ cũng phải nằm trong miền số nguyên an toàn.
    cartTotal+=item.quantity;
    if(!Number.isSafeInteger(cartTotal))throw Error("Invalid cart total");
    const total=(map.get(item.id)||0)+item.quantity;
    if(!Number.isSafeInteger(total))throw Error("Invalid cart total");
    map.set(item.id,total);
  }
  return JSON.stringify([...map.entries()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));
}
/** @param {{method:unknown,customer:unknown,items:unknown}} order @param {{method:string,customer:{name:string,phone:string,address:string},items:{id:string,quantity:number}[]}} request */
export function matchesCheckout(order,request){
  try{
    // Không đối chiếu hai yêu cầu thiếu hoặc không chuẩn hóa phương thức thanh toán.
    if(!order||typeof order!=="object"||Array.isArray(order)||!request||typeof request!=="object"||Array.isArray(request)||!["method","customer","items"].every(k=>Object.hasOwn(order,k)&&Object.hasOwn(request,k)))return false;
    if(typeof request.method!=="string"||request.method.trim()===""||request.method.trim()!==request.method||order.method!==request.method||typeof order.customer!=="string"||typeof order.items!=="string")return false;
    const c=JSON.parse(order.customer),items=JSON.parse(order.items);
    if(!c||typeof c!=="object"||Array.isArray(c)||!request.customer||typeof request.customer!=="object"||Array.isArray(request.customer))return false;
    return ["name","phone","address"].every(k=>Object.hasOwn(c,k)&&Object.hasOwn(request.customer,k)&&typeof c[k]==="string"&&c[k].trim()!==""&&c[k]===request.customer[/** @type {"name"|"phone"|"address"} */(k)])&&Array.isArray(items)&&quantities(items)===quantities(request.items);
  }catch{return false;}
}
