import type { Metadata } from "next";
import localFont from "next/font/local";
import { Anybody, IBM_Plex_Mono } from "next/font/google";
import { Motion } from "@/components/motion";
import { setUp } from "@/lib/still";
import "./globals.css";

const anybody = Anybody({ subsets: ["latin"], weight: "variable", axes: ["wdth"], variable: "--font-anybody" });
const hanken = localFont({ src: "./fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900", variable: "--font-hanken" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex" });

export const metadata: Metadata = {
  title: "Coder's Zone: every line is a stop",
  description:
    "Practice problems where you ride along while your own Python runs, line by line, and see where it went wrong.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anybody.variable} ${hanken.variable} ${plex.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setUp }} />
      </head>
      <body id="top">
        {children}
        <Motion />
      </body>
    </html>
  );
}
