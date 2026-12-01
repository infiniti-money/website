import type { Metadata } from "next";
import "./globals.css";
import PwaRegistration from "@/components/shop/pwa-registration";
export const metadata: Metadata = {
  metadataBase: new URL("https://infiniti-seller.supertulip11.chatgpt.site"),
  title: "Infiniti Seller — Công nghệ cho bạn. Kỹ thuật tận tâm.",
  description:
    "Laptop, máy tính, camera, máy in và phụ kiện. Đặt lịch sửa chữa máy tính, máy in tại nhà, lắp đặt mạng và camera cùng Infiniti Seller.",
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  manifest: "/manifest.webmanifest",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}<PwaRegistration /></body>
    </html>
  );
}
