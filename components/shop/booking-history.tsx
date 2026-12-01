"use client";
import {useEffect,useState} from "react";
import {services} from "@/lib/catalog";
import {statusLabels} from "@/lib/client";
import {bookingCalendar} from "@/lib/booking-calendar.mjs";
type Booking={id:string;service:string;date:string;slot:string;status:string;created_at:string};
export default function BookingHistory(){
  const [rows,setRows]=useState<Booking[]|null>(null);
  const [error,setError]=useState("");
  const [signedOut,setSignedOut]=useState(false);
  const [revision,setRevision]=useState(0);
  const [cancelId,setCancelId]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  function exportCalendar(row:Booking){
    const ics=bookingCalendar(row);
    if(!ics){setNotice("Không thể tạo tệp lịch cho yêu cầu này.");return;}
    const url=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=url;link.download="infiniti-lich-ky-thuat.ics";
    document.body.appendChild(link);link.click();link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function cancelBooking(){
    if(!cancelId||busy)return;
    setBusy(true);setNotice("");
    try{
      const response=await fetch("/api/bookings/"+encodeURIComponent(cancelId),{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"cancelled"}),cache:"no-store"});
      setNotice(response.ok?"Đã hủy yêu cầu kỹ thuật.":"Không thể hủy yêu cầu. Vui lòng kiểm tra trạng thái mới.");
    }catch{setNotice("Không thể kết nối. Vui lòng kiểm tra trạng thái trước khi thử lại.");}
    finally{setBusy(false);setCancelId(null);setRevision(v=>v+1);}
  }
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
    {notice&&<p role="status">{notice}</p>}
    {signedOut?<p role="status"><a className="btn btn-blue" href="/signin-with-chatgpt?return_to=%2Flich-ky-thuat">Đăng nhập để xem lịch</a></p>:error?<p role="alert">{error}</p>:rows===null?<p role="status">Đang tải lịch kỹ thuật…</p>:!rows.length?<p role="status">Bạn chưa có yêu cầu kỹ thuật nào.</p>:<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{rows.map(row=><article className="order-card" key={row.id}>
      <div><b>{services.find(s=>s.id===row.service)?.name||"Dịch vụ kỹ thuật"}</b><span className={"status "+row.status}>{statusLabels[row.status]||row.status}</span></div>
      <p>Ngày hẹn: {row.date}</p><p>Khung giờ: {row.slot}</p><small>Mã yêu cầu: {row.id.slice(0,8)}</small>
      {row.status==="confirmed"&&<><button type="button" className="btn btn-outline small" onClick={()=>exportCalendar(row)}>Thêm vào lịch (.ics)</button><small>Tệp lịch không tự đồng bộ khi yêu cầu thay đổi.</small></>}
      {row.status==="new"&&(cancelId===row.id?<div><p>Xác nhận hủy yêu cầu chưa được xác nhận?</p><button type="button" className="btn btn-outline small" disabled={busy} onClick={()=>void cancelBooking()}>Xác nhận hủy</button><button type="button" className="btn btn-outline small" disabled={busy} onClick={()=>setCancelId(null)}>Giữ lịch</button></div>:<button type="button" className="btn btn-outline small" disabled={busy} onClick={()=>setCancelId(row.id)}>Hủy yêu cầu</button>)}
    </article>)}</div>}
  </section>;
}
