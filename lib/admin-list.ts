import {db,HttpError} from "./server";
import {adminListQuery} from "./admin-list-query.mjs";
export async function adminList(resource:"orders"|"bookings"|"products"|"customers",params:URLSearchParams){
  const q=adminListQuery(resource,params);
  if(!q)throw new HttpError(400,"Trạng thái không hợp lệ.");
  const count=(await db().prepare(q.countSql).bind(...q.args).first<{n:number}>())?.n||0;
  const pages=Math.max(1,Math.ceil(count/q.size)),page=Math.min(q.page,pages);
  const rows=(await db().prepare(q.listSql).bind(...q.args,q.size,(page-1)*q.size).all()).results;
  return {rows,count,pages,page};
}
