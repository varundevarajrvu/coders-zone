import type { Metadata } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const newsreader = localFont({ src: "./fonts/newsreader-display-normal.woff2", variable: "--font-newsreader" });
const hanken = localFont({ src: "./fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900", variable: "--font-hanken" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex" });

export const metadata: Metadata = {
  title: "Coder's Zone: answers you can defend",
  description:
    "Practice problems that replay your own Python code line by line, then show you why the solution works.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${hanken.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
