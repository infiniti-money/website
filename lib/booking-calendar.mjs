const slots=new Set(["08:00–10:00","10:00–12:00","13:00–15:00","15:00–17:00"]);
/** @param {{id:string,date:string,slot:string,status:string}} booking @param {Date} [now] */
export function bookingCalendar(booking,now=new Date()){
  if(!(now instanceof Date)||!Number.isFinite(now.getTime())||!booking||typeof booking!=="object"||booking.status!=="confirmed"||!slots.has(booking.slot)||!/^[a-zA-Z0-9_-]{1,160}$/.test(booking.id)||!/^\d{4}-\d{2}-\d{2}$/.test(booking.date))return null;
  const day=new Date(booking.date+"T00:00:00Z");
  if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==booking.date)return null;
  const [start,end]=booking.slot.split("–");
  /** @param {Date} d */
  const utc=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  const begins=new Date(booking.date+"T"+start+":00+07:00"),ends=new Date(booking.date+"T"+end+":00+07:00");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Infiniti Seller//Lich ky thuat//VI","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:Lịch kỹ thuật Infiniti Seller","X-WR-TIMEZONE:Asia/Ho_Chi_Minh","BEGIN:VEVENT","UID:"+booking.id+"@infiniti-seller","DTSTAMP:"+utc(now),"DTSTART:"+utc(begins),"DTEND:"+utc(ends),"STATUS:CONFIRMED","SUMMARY;LANGUAGE=vi:Infiniti Seller - Lịch hẹn kỹ thuật","DESCRIPTION;LANGUAGE=vi:Vui lòng kiểm tra trạng thái lịch hẹn trong tài khoản trước khi đến cửa hàng.","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
