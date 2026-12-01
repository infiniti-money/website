// created_at do máy chủ ghi theo ISO UTC. Ngày báo cáo là ngày tạo đơn ở Việt Nam.
export const reportDaySql = "date(created_at,'+7 hours')";
const paid = "status!='cancelled' AND payment_status='paid'";
const amount = "CASE WHEN "+paid+" AND typeof(total)='integer' AND total>=0 THEN total ELSE 0 END";
/** @param {number} days @param {Date} now */
export function reportWindow(days,now=new Date()){
  const range=[0,1,7,30].includes(days)?days:0;
  const today=new Date(now.getTime()+7*3600000).toISOString().slice(0,10);
  const start=n=>new Date(now.getTime()+7*3600000-(n-1)*86400000).toISOString().slice(0,10);
  const trendDays=range||7;
  const where=range?" WHERE "+reportDaySql+" BETWEEN ? AND ?":"";
  const args=range?[start(range),today]:[];
  return {
    days:range, trendDays, today, start:start(trendDays),
    reportSql:"SELECT COUNT(*) AS count,COALESCE(SUM(CASE WHEN "+paid+" THEN 1 ELSE 0 END),0) AS paid,COALESCE(SUM(CASE WHEN status='pending' AND payment_status!='paid' THEN 1 ELSE 0 END),0) AS pending,COALESCE(SUM("+amount+"),0) AS collected FROM orders"+where,
    args,
    trendSql:"SELECT "+reportDaySql+" AS day, SUM("+amount+") AS total FROM orders WHERE "+reportDaySql+" BETWEEN ? AND ? GROUP BY day ORDER BY day",
  };
}
/** @param {{day:string,total:number}[]} rows @param {number} days @param {Date} now */
export function fillTrend(rows,days,now=new Date()){
  const byDay=new Map(rows.map(row=>[row.day,row.total]));
  const size=reportWindow(days,now).trendDays;
  return Array.from({length:size},(_,i)=>{
    const day=new Date(now.getTime()+7*3600000-(size-1-i)*86400000).toISOString().slice(0,10);
    return {day,total:byDay.get(day)||0};
  });
}
