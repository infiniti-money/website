"use client";
import {useEffect,useState} from "react";
import {services} from "@/lib/catalog";
import {statusLabels} from "@/lib/client";
type Booking={id:string;service:string;date:string;slot:string;status:string;created_at:string};
export default function BookingHistory(){
  const [rows,setRows]=useState<Booking[]|null>(null);
  const [error,setError]=useState("");
  const [signedOut,setSignedOut]=useState(false);
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setRows(null);setError("");setSignedOut(false);
    fetch("/api/bookings",{signal:controller.signal,cache:"no-store"}).then(async r=>{
      if(r.status===401||r.status===403){if(!controller.signal.aborted)setSignedOut(true);return;}
      if(!r.ok)throw Error("Không tải được lịch kỹ thuật.");
      const data=await r.json() as {bookings?:unknown};
      if(!data || !Array.isArray(data.bookings) || !data.bookings.every(b=>b && ["id","service","date","slot","status","created_at"].every(k=>typeof b[k]==="string"))) throw Error("Dữ liệu không hợp lệ.");
      if(!controller.signal.aborted)setRows(data.bookings as Booking[]);
    }).catch(()=>{if(!controller.signal.aborted)setError("Không tải được lịch kỹ thuật. Vui lòng thử lại.");});
    return ()=>controller.abort();
  },[revision]);
  return <section aria-label="Danh sách lịch kỹ thuật">
    <div className="catalog-filter-strip"><a href="/dich-vu" className="btn btn-blue small">Đặt lịch mới</a><button type="button" className="btn btn-outline small" onClick={()=>setRevision(v=>v+1)}>Làm mới</button></div>
    {signedOut?<p role="status"><a className="btn btn-blue" href="/signin-with-chatgpt?return_to=%2Flich-ky-thuat">Đăng nhập để xem lịch</a></p>:error?<p role="alert">{error}</p>:rows===null?<p role="status">Đang tải lịch kỹ thuật…</p>:!rows.length?<p role="status">Bạn chưa có yêu cầu kỹ thuật nào.</p>:<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{rows.map(row=><article className="order-card" key={row.id}>
      <div><b>{services.find(s=>s.id===row.service)?.name||"Dịch vụ kỹ thuật"}</b><span className={"status "+row.status}>{statusLabels[row.status]||row.status}</span></div>
      <p>Ngày hẹn: {row.date}</p><p>Khung giờ: {row.slot}</p><small>Mã yêu cầu: {row.id.slice(0,8)}</small>
    </article>)}</div>}
  </section>;
}
