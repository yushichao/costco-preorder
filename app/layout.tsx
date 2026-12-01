import type { Metadata } from "next";
import { SiteLayout } from "@/components/layout/SiteLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "Costco 好物代买",
  description:
    "浏览本批 Costco 商品并提交代买订单。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh"
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}
