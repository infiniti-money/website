// Điều kiện được đánh giá ngay trong UPDATE, không phụ thuộc bản ghi SELECT cũ.
export const confirmPayosSql = "UPDATE orders SET payment_status='paid' WHERE id=? AND method='payos' AND total=? AND status!='cancelled' AND payment_status='unpaid'";
export const cancelFailedPayosSql = "UPDATE orders SET status='cancelled' WHERE id=? AND method='payos' AND status='pending' AND payment_status='unpaid'";
