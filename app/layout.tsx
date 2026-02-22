import type { Metadata, Viewport } from "next";
import { Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CallPal — Phone Call Practice",
  description:
    "Practice phone calls in Realistic or Guide mode. Sharpen your communication skills with AI-powered simulated calls.",
};

export const viewport: Viewport = {
  themeColor: "#0f1117",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${sora.variable} ${dmSans.variable} antialiased bg-[#0f1117] text-slate-100 h-screen overflow-hidden`}
      >
        {/* Ambient gradients */}
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-80 h-80 bg-[#2dd4bf]/4 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-[#a855f7]/4 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-0 w-48 h-48 bg-[#f59e0b]/3 rounded-full blur-3xl" />
        </div>

        {/* Page content — full width so call screens can use split layout */}
        <main className="relative z-10 h-full overflow-y-auto overflow-x-hidden pb-24">
          {children}
        </main>

        <BottomNav />
      </body>
    </html>
  );
}
