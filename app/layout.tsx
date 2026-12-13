import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-sans-face",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Echo — music similarity, with the evidence",
  description:
    "Concept prototype: compare two tracks and get a similarity report with matched segments, evidence, prior art and a reasoned verdict. A human decides.",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-30 bg-background">
          <div className="shell flex h-14 items-stretch border-b border-line">
            <Link href="/" className="mr-6 flex items-center gap-2.5" aria-label="Echo, all cases">
              <Logo />
              <span className="font-display text-[1.35rem] leading-none tracking-tight">Echo</span>
            </Link>
            <Nav />
            <p className="ml-auto hidden items-center font-mono text-[12px] text-muted sm:flex">Mock data</p>
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-line">
          <div className="shell flex flex-col gap-1 py-5 text-[13px] text-muted sm:flex-row sm:justify-between">
            <span>Echo, a design-engineering concept by Denys Sergushkin.</span>
            <span>All tracks, people and numbers are fictional. Not affiliated with any collecting society.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function Logo() {
  return (
    <svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true" className="text-foreground">
      <path d="M1 16V7M4 16V3M7 16V9" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <path d="M12 16V10M15 16V6M18 16V11" fill="none" stroke="currentColor" strokeWidth="1.25" opacity="0.4" />
    </svg>
  );
}
