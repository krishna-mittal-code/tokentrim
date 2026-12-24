import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TokenTrim — LLM Cost Optimizer",
  description:
    "Deterministic LLM cost savings across model routing, prompt caching, batching, and committed capacity with zero double-counting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body
        suppressHydrationWarning
        className="bg-grid-pattern min-h-screen bg-[#09090b] font-sans text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200"
      >
        {children}
      </body>
    </html>
  );
}