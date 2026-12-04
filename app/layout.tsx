import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "Echo — music similarity, with the evidence",
  description:
    "Concept prototype: compare two tracks and get a similarity report with matched segments, evidence, prior art and a reasoned verdict. A human decides.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="glass-panel sticky top-0 z-30">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2" aria-label="Echo, all cases">
              <Logo />
              <span className="text-[17px] font-semibold tracking-tight">Echo</span>
            </Link>
            <nav className="flex items-center gap-1 text-sm" aria-label="Main">
              <Link href="/" className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-hover hover:text-foreground">
                Cases
              </Link>
              <Link href="/new" className="rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-hover hover:text-foreground">
                New comparison
              </Link>
            </nav>
            <span className="glass-control ml-auto hidden rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:inline">
              Concept · mock data
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
            <span>Echo v0.2 · a design-engineering concept by Denys Sergushkin. Material after Solid Glass.</span>
            <span>All tracks, people and numbers are fictional. Not affiliated with any collecting society.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function Logo() {
  // A sound and its echo: the reference bar, then the same shape repeated, fainter.
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="6.5" fill="var(--card)" stroke="var(--border-strong)" />
      {[7, 5, 9].map((h, i) => (
        <rect key={`a${i}`} x={5 + i * 2.4} y={12 - h / 2} width="1.5" height={h} rx="0.75" fill="var(--track-a)" />
      ))}
      {[7, 5, 9].map((h, i) => (
        <rect key={`b${i}`} x={13 + i * 2.4} y={12 - (h * 0.7) / 2} width="1.5" height={h * 0.7} rx="0.75" fill="var(--track-b)" opacity="0.75" />
      ))}
    </svg>
  );
}
