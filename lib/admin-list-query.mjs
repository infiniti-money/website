// Tên bảng và cột cố định, giá trị bộ lọc luôn bind.
const statuses={orders:["pending","processing","shipped","completed","cancelled"],bookings:["new","confirmed","completed","cancelled"]};
/** @param {"orders"|"bookings"} resource @param {URLSearchParams} params */
export function adminListQuery(resource,params){
  if(!Object.hasOwn(statuses,resource))throw Error("Invalid resource");
  const status=params.get("status")||"";
  if(status&&!statuses[resource].includes(status))return null;
  const raw=Number(params.get("page")||1);
  const page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;
  const size=25;
  const where=status?" WHERE status=?":"";
  return {page,size,args:status?[status]:[],countSql:"SELECT COUNT(*) AS n FROM "+resource+where,listSql:"SELECT * FROM "+resource+where+" ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?"};
}
