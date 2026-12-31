import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import DawatAssistantWidget from "@/components/assistant/DawatAssistantWidget";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dawat - Catering Service",
  description: "Catering Service Management Platform",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable} font-sans`}
    >
      <body className="flex min-h-screen flex-col">
        <main className="flex-1">{children}</main>
        <DawatAssistantWidget />
      </body>
    </html>
  );
}
