const services = new Set(["computer","printer","camera","network"]);
const slots = new Set(["08:00–10:00","10:00–12:00","13:00–15:00","15:00–17:00"]);
const statuses = new Set(["new","confirmed","completed","cancelled"]);

/** Validate an untrusted booking payload before it is rendered in customer history. */
export function isBookingRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const {id,service,date,slot,status,created_at:createdAt} = value;
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,160}$/.test(id)) return false;
  if (typeof service !== "string" || !services.has(service)) return false;
  if (typeof slot !== "string" || !slots.has(slot)) return false;
  if (typeof status !== "string" || !statuses.has(status)) return false;
  if (typeof date !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) return false;
  const day = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0,10) !== date) return false;
  if (typeof createdAt !== "string" || !Number.isFinite(Date.parse(createdAt))) return false;
  return true;
}
