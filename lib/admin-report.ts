import {db} from "./server";
import {reportWindow,fillTrend} from "./admin-report-query.mjs";
type Totals={count:number;paid:number;pending:number;collected:number};
export async function adminReport(days:number) {
  const now=new Date(), q=reportWindow(days,now);
  const [summary,trend]=await db().batch([
    db().prepare(q.reportSql).bind(...q.args),
    db().prepare(q.trendSql).bind(q.start,q.today),
  ]);
  const report=(summary.results[0]||{count:0,paid:0,pending:0,collected:0}) as Totals;
  return {report,trend:fillTrend(trend.results as {day:string;total:number}[],q.days,now),days:q.days};
}
