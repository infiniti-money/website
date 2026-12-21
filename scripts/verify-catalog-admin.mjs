import assert from "node:assert/strict";
import {filterCatalog, normalizeSearch, clampPage} from "../lib/catalog-search.mjs";
import {summarizeOrders, reportCsv, dailyPaidTrend, lowStockProducts} from "../lib/admin-metrics.mjs";
const products = [
  {id:"one",name:"Điện thoại",specs:"128 GB",category:"Điện thoại",tag:"",stock:2,active:1,price:300},
  {id:"demo-two",name:"Điện thoại",specs:"64 GB",category:"Điện thoại",tag:"",stock:4,active:1,price:200},
  {id:"three",name:"Máy in",specs:"Laser",category:"Máy in",tag:"",stock:0,active:1,price:100},
];
const filters = {search:"",category:"Tất cả",sort:"featured",favoritesOnly:false,favorites:[],stockOnly:false};
assert.equal(normalizeSearch(" ĐIỆN thoại "), "dien thoai");
assert.deepEqual(filterCatalog(products,{...filters,search:"dien 128"}).map(p=>p.id),["one"]);
assert.deepEqual(filterCatalog(products,{...filters,stockOnly:true}).map(p=>p.id),["one"]);
assert.deepEqual(filterCatalog(products,{...filters,category:"Điện thoại",sort:"low"}).map(p=>p.id),["demo-two","one"]);
assert.deepEqual(filterCatalog(products,{...filters,favoritesOnly:true,favorites:["three"]}).map(p=>p.id),["three"]);
assert.equal(clampPage(5,25,24),2);
assert.equal(clampPage(9,0,24),1);
const order = {id:"a",created_at:"2026-12-01T17:00:00Z",status:"completed",payment_status:"paid",total:100};
const orders = [order,order,{...order,id:"b",created_at:"2026-12-01T16:59:59Z"},{...order,id:"c",status:"cancelled"},{...order,id:"d",status:"pending",payment_status:"unpaid"},{...order,id:"e",created_at:"not-a-date"},{...order,id:"f",created_at:"2026-12-02T00:00:00",total:500}];
assert.deepEqual(summarizeOrders(orders,1,new Date("2026-12-02T03:00:00Z")),{count:3,paid:1,pending:1,collected:100});
assert.throws(()=>summarizeOrders([order,{...order,id:"bad",total:-5}],0), RangeError);
const csv = reportCsv({count:3,paid:1,pending:1,collected:100},7);
assert(csv.startsWith("\uFEFF"));
assert(csv.includes("7 ngày,3,1,1,100\r\n"));
assert.throws(()=>reportCsv({count:NaN,paid:-1,pending:1,collected:Infinity},0), RangeError);
console.log("12 catalog and admin regression assertions passed");

const trend=dailyPaidTrend(orders,7,new Date("2026-12-02T03:00:00Z"));
assert.equal(trend.length,7);
assert.deepEqual(trend.slice(-2),[{day:"2026-12-01",total:100},{day:"2026-12-02",total:100}]);
assert.deepEqual(lowStockProducts([...products,{...products[0],id:"hidden",stock:0,active:0}],1).map(p=>p.id),["three"]);
console.log("3 additional trend and stock checks passed");

// Biểu đồ và tổng hợp phải chọn cùng bản ghi đầu tiên hợp lệ theo kỳ.
const duplicateOrders = [{...order,status:"cancelled"},order,{...order,id:"b",payment_status:"unpaid"},{...order,id:"b"},{...order,id:"c",total:0},{...order,id:"c"},{...order,id:"d"}];
const reportNow = new Date("2026-12-02T03:00:00Z");
assert.equal(dailyPaidTrend(duplicateOrders,7,reportNow).reduce((sum,p)=>sum+p.total,0),100);
assert.equal(dailyPaidTrend(duplicateOrders,7,reportNow).reduce((sum,p)=>sum+p.total,0),summarizeOrders(duplicateOrders,7,reportNow).collected);
console.log("2 admin trend consistency assertions passed");

// Bản ghi ngoài kỳ không được chiếm ID của bản ghi trong kỳ.
const outside = [{...order,created_at:"2026-11-01T00:00:00Z"},order];
assert.equal(dailyPaidTrend(outside,1,reportNow).reduce((sum,p)=>sum+p.total,0),summarizeOrders(outside,1,reportNow).collected);
assert.equal(dailyPaidTrend(outside,1,reportNow)[0].total,100);

// Ngưỡng lỗi không được làm biến mất cảnh báo tồn kho.
for (const threshold of [NaN, Infinity, -1, 2.5]) {
  assert.deepEqual(lowStockProducts(products, threshold), lowStockProducts(products, 5));
}
assert.deepEqual(lowStockProducts(products, 0), []);

// Kỳ lỗi không được mở rộng phạm vi báo cáo hoặc gây lỗi định dạng ngày.
for (const days of [NaN, Infinity, -1, 2.5, Number.MAX_SAFE_INTEGER]) {
  assert.deepEqual(summarizeOrders(orders, days, reportNow), {count:0,paid:0,pending:0,collected:0});
}
assert.deepEqual(summarizeOrders(orders, 7, new Date(NaN)), {count:0,paid:0,pending:0,collected:0});
assert.deepEqual(lowStockProducts([...products, null, {...products[0],id:42}, {...products[0],id:" "}], 5), lowStockProducts(products, 5));

// Dữ liệu doanh thu lỗi phải bị từ chối, không được âm thầm sửa thành 0.
assert.throws(()=>dailyPaidTrend([{...order,total:-1}],7,reportNow), RangeError);
for (const days of [14,90,366]) assert.equal(dailyPaidTrend(orders,days,reportNow).length,days);
assert.deepEqual(dailyPaidTrend(orders,367,reportNow),[]);
assert.throws(()=>reportCsv({count:3,paid:2,pending:2,collected:100},7),RangeError);

// Kỳ "Tất cả" phải có biểu đồ theo tháng, không để Dashboard rỗng.
const allTimeOrders = [
  {...order,id:"jan",created_at:"2026-01-31T16:00:00Z",total:100},
  {...order,id:"feb",created_at:"2026-02-01T17:00:00Z",total:200},
  {...order,id:"mar",created_at:"2026-03-01T17:00:00Z",total:300},
  {...order,id:"cancelled",created_at:"2026-03-02T17:00:00Z",status:"cancelled",total:900},
  {...order,id:"invalid-date",created_at:"không-phải-ngày",total:700},
];
const allTimeTrend = dailyPaidTrend(allTimeOrders,0,reportNow);
assert.deepEqual(allTimeTrend,[
  {day:"2026-01",total:100},
  {day:"2026-02",total:200},
  {day:"2026-03",total:300},
]);
assert.equal(allTimeTrend.reduce((sum,point)=>sum+point.total,0),600);
assert.deepEqual(dailyPaidTrend(orders,-1,reportNow),[]);
assert.deepEqual(dailyPaidTrend(orders,NaN,reportNow),[]);

