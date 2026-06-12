import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "SDA Exam Prep · Statistical Data Analysis (G0O00)",
  description:
    "Rapid-revision dashboard for Statistical Data Analysis: oral-style active recall, R-output interpretation, and interactive statistical geometry.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="min-h-screen">
        <Sidebar />
        <main className="lg:pl-72">{children}</main>
      </body>
    </html>
  );
}
