import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument-serif" });

export const metadata: Metadata = {
  title: "Symphony — music similarity, with the evidence",
  description:
    "Concept prototype: compare two tracks and get a similarity report with matched segments, evidence, prior art and a reasoned verdict. A human decides.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2" aria-label="Symphony, all cases">
              <Logo />
              <span className="font-serif text-2xl leading-none">Symphony</span>
            </Link>
            <nav className="flex items-center gap-1 text-sm" aria-label="Main">
              <Link href="/" className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                Cases
              </Link>
              <Link href="/new" className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
                New comparison
              </Link>
            </nav>
            <span className="ml-auto hidden rounded-full border border-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:inline">
              Concept · mock data
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
            <span>Symphony v0.1 · a design-engineering concept by Denys Sergushkin.</span>
            <span>All tracks, people and numbers are fictional. Not affiliated with any collecting society.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function Logo() {
  // Two offset waves that meet: reference and query.
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 9c3-5 5-5 8 0s5 5 8 0 3-3 4-2" fill="none" stroke="var(--track-a)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M2 16c3-5 5-5 8 0s5 5 8 0 3-3 4-2" fill="none" stroke="var(--track-b)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
