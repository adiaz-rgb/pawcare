import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "PawCare Portal | Veterinary & Adoption System",
  description: "Clinic operations, medical records, and adoption workflows.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body
        className={`${inter.className} font-sans antialiased bg-[#F4F5F4] text-[#171717]`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}