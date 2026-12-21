const slots=new Set(["08:00–10:00","10:00–12:00","13:00–15:00","15:00–17:00"]);
/** @param {string} line */
export function foldIcsLine(line) {
  if (typeof line !== "string" || /[\r\n]/.test(line)) {
    throw new TypeError("Dòng iCalendar phải là chuỗi đơn, không chứa CR/LF");
  }
  const encoder = new TextEncoder();
  const folded = [];
  let part = "", octets = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (octets + size > 75) {
      folded.push(part);
      part = " " + character;
      octets = 1 + size;
    } else {
      part += character;
      octets += size;
    }
  }
  folded.push(part);
  return folded.join("\r\n");
}
/** @param {{id:string,date:string,slot:string,status:string}} booking @param {Date} [now] */
export function bookingCalendar(booking,now=new Date()){
  if(!booking||typeof booking!=="object"||Array.isArray(booking)||!["id","date","slot","status"].every(key=>Object.hasOwn(booking,key))||!(now instanceof Date)||!Number.isFinite(now.getTime())||booking.status!=="confirmed"||!slots.has(booking.slot)||typeof booking.id!=="string"||!/^[a-zA-Z0-9_-]{1,160}$/.test(booking.id)||typeof booking.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(booking.date))return null;
  const day=new Date(booking.date+"T00:00:00Z");
  if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==booking.date)return null;
  const [start,end]=booking.slot.split("–");
  /** @param {Date} d */
  const utc=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  const begins=new Date(booking.date+"T"+start+":00+07:00"),ends=new Date(booking.date+"T"+end+":00+07:00");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Infiniti Seller//Service Calendar//VI","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+booking.id+"@infiniti-seller","DTSTAMP:"+utc(now),"DTSTART:"+utc(begins),"DTEND:"+utc(ends),"SUMMARY:Infiniti Seller - Lịch hẹn kỹ thuật","DESCRIPTION:Kiểm tra trạng thái lịch hẹn mới nhất trong tài khoản Infiniti Seller.","END:VEVENT","END:VCALENDAR",""].map(foldIcsLine).join("\r\n");
}
