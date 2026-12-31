import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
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
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              color: "#302821",
              border: "1px solid #E9DFD1",
              background: "#FFFCF7",
            },
            success: {
              iconTheme: {
                primary: "#15803D",
                secondary: "#FFFFFF",
              },
              style: {
                color: "#166534",
                borderColor: "#86EFAC",
                background: "#F0FDF4",
              },
            },
            error: {
              iconTheme: {
                primary: "#DC2626",
                secondary: "#FFFFFF",
              },
              style: {
                color: "#991B1B",
                borderColor: "#FCA5A5",
                background: "#FEF2F2",
              },
            },
          }}
        />
        <DawatAssistantWidget />
      </body>
    </html>
  );
}
