// Khách chỉ hủy yêu cầu chưa được xác nhận; quản trị không mở lại lịch đã đóng.
export const cancelOwnBookingSql="UPDATE bookings SET status='cancelled' WHERE id=? AND user_id=? AND status='new'";
/** @param {string} current @param {string} next */
export function bookingTransition(current,next){
  return (current==="new"&&["confirmed","cancelled"].includes(next))||
    (current==="confirmed"&&["completed","cancelled"].includes(next));
}
export const transitionBookingSql="UPDATE bookings SET status=? WHERE id=? AND status=?";
