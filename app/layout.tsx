import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Free Fire · Recovery Email Support",
  description: "Recovery email code verification support",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
