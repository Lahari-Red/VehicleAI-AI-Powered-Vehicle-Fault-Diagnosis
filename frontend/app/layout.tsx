import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VehicleAI — Manual Intelligence",
  description: "AI-powered vehicle fault diagnosis from your service manuals",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
        <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))]">
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
            {children}
          </div>
        </div>
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}