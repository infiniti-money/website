// Tên bảng và cột cố định, giá trị bộ lọc luôn bind.
const statuses={orders:["pending","processing","shipped","completed","cancelled"],bookings:["new","confirmed","completed","cancelled"]};
/** @param {"orders"|"bookings"|"products"|"customers"} resource @param {URLSearchParams} params */
export function adminListQuery(resource,params){
  if(resource==="products"||resource==="customers")return searchList(resource,params);
  if(!Object.hasOwn(statuses,resource))throw Error("Invalid resource");
  const status=params.get("status")||"";
  if(status&&!statuses[resource].includes(status))return null;
  const raw=Number(params.get("page")||1);
  const page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;
  const size=25;
  const where=status?" WHERE status=?":"";
  return {page,size,args:status?[status]:[],countSql:"SELECT COUNT(*) AS n FROM "+resource+where,listSql:"SELECT * FROM "+resource+where+" ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?"};
}

/** @param {"products"|"customers"} resource @param {URLSearchParams} params */
function searchList(resource,params){
  const raw=Number(params.get("page")||1),page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;
  const size=25,term=(params.get("q")||"").trim().slice(0,100);
  if(resource==="products"){
    const where=term?" WHERE instr(lower(name||' '||category||' '||specs),lower(?))>0":"";
    return {page,size,args:term?[term]:[],countSql:"SELECT COUNT(*) AS n FROM products"+where,listSql:"SELECT * FROM products"+where+" ORDER BY rowid DESC,id DESC LIMIT ? OFFSET ?"};
  }
  // Use valid JSON only; latest record is deterministic. No separate PII copy.
  const cte=`WITH source AS (
    SELECT id,customer,created_at,'order' AS kind FROM orders
    UNION ALL SELECT id,customer,created_at,'booking' AS kind FROM bookings
  ), extracted AS (
    SELECT id,kind,created_at,
      json_extract(CASE WHEN json_valid(customer) THEN customer ELSE '{}' END,'$.name') AS name,
      json_extract(CASE WHEN json_valid(customer) THEN customer ELSE '{}' END,'$.phone') AS phone,
      json_extract(CASE WHEN json_valid(customer) THEN customer ELSE '{}' END,'$.address') AS address
    FROM source
  ), clean AS (
    SELECT *,replace(replace(replace(replace(replace(trim(phone),' ',''),'-',''),'.',''),'(',''),')','') AS cleaned FROM extracted WHERE typeof(phone)='text'
  ), normalized AS (
    SELECT *,CASE WHEN substr(cleaned,1,3)='+84' THEN '0'||substr(cleaned,4) ELSE cleaned END AS customer_key FROM clean
  ), ranked AS (
    SELECT *,row_number() OVER(PARTITION BY customer_key ORDER BY created_at DESC,kind DESC,id DESC) AS rn,
    SUM(CASE WHEN kind='order' THEN 1 ELSE 0 END) OVER(PARTITION BY customer_key) AS orders,
    SUM(CASE WHEN kind='booking' THEN 1 ELSE 0 END) OVER(PARTITION BY customer_key) AS bookings
    FROM normalized WHERE length(customer_key) BETWEEN 10 AND 11 AND customer_key NOT GLOB '*[^0-9]*' AND substr(customer_key,1,1)='0'
  ), customers AS (
    SELECT customer_key AS id,COALESCE(name,'') AS name,phone,COALESCE(address,'') AS address,orders,bookings,created_at AS last_activity FROM ranked WHERE rn=1
  ) `;
  const where=term?" WHERE instr(lower(name||' '||phone||' '||id||' '||address),lower(?))>0":"";
  return {page,size,args:term?[term]:[],countSql:cte+"SELECT COUNT(*) AS n FROM customers"+where,listSql:cte+"SELECT * FROM customers"+where+" ORDER BY last_activity DESC,id DESC LIMIT ? OFFSET ?"};
}
