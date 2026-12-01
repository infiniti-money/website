import type {Metadata} from "next";
import {ArticleShell} from "@/components/shop/article-shell";
import BookingHistory from "@/components/shop/booking-history";
export const metadata:Metadata={title:"Lịch kỹ thuật của bạn | Infiniti Seller",robots:{index:false,follow:false}};
export default function BookingsPage(){return <ArticleShell><main className="container article-list-page">
  <header className="article-list-hero"><div className="eyebrow">INFINITI SELLER · HỖ TRỢ</div><h1>Lịch kỹ thuật <span>của bạn.</span></h1><p>Tra cứu yêu cầu đã gửi và trạng thái xác nhận. Lịch chỉ được xác nhận khi cửa hàng cập nhật.</p></header>
  <BookingHistory/>
</main></ArticleShell>;}
