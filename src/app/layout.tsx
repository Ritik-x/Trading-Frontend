import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthContext";

export const metadata: Metadata = {
  title: "TradeX — Paper Trading Platform",
  description: "Real-time simulated paper trading platform for Indian Equities (NSE/BSE).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full bg-[#0B0F17]">
      <body className="h-full bg-[#0B0F17] text-zinc-100 antialiased selection:bg-blue-600/30 selection:text-blue-200">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
