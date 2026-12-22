import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeskPulse AI — SaaS Support Dashboard",
  description: "AI-powered SaaS customer support dashboard built with Next.js, TypeScript, and Tailwind CSS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
