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
  twitter: { card: "summary_large_image" },
};

// The browser matches the bench and the title between two pages by name. Only things on
// screen take part, so the bench never flies in from somewhere the visitor can't see, and
// of the twelve titles only the one being opened or left does. It has to be an inline
// script in the head, because `pagereveal` fires before the page's own code has loaded.
const transitions = `(() => {
  const name = (event, other) => {
    if (!event.viewTransition) return;
    const paths = [location.pathname, other ? new URL(other).pathname : ""].join(" ");
    for (const el of document.querySelectorAll("[data-vt]")) {
      const box = el.getBoundingClientRect(), vt = el.dataset.vt;
      const seen = box.bottom > 0 && box.top < innerHeight;
      const wanted = vt === "bench" || paths.includes("/" + vt.replace("title-", "") + "/");
      el.style.viewTransitionName = seen && wanted ? vt : "none";
    }
  };
  addEventListener("pageswap", (e) => name(e, e.activation?.entry?.url));
  addEventListener("pagereveal", (e) => name(e, window.navigation?.activation?.from?.url));
})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${hanken.variable} ${plex.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: transitions }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
