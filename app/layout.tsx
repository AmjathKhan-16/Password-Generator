import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CipherSafe Password Manager",
  description: "A production-ready encrypted password manager built with Next.js App Router."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}