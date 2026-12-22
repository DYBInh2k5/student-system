import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduCore - Hệ thống Quản lý Đào tạo & Cổng Sinh viên",
  description:
    "Hệ thống quản lý sinh viên, đăng ký học phần, bảng điểm GPA, lịch thi, điểm danh và học phí.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased min-h-screen font-sans">{children}</body>
    </html>
  );
}
