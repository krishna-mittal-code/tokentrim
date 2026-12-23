import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenTrim — LLM Cost Optimizer",
  description: "Workload intake, cost engine, and optimization report.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}