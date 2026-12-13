import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found · Echo",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="shell py-24">
      <h1 className="type-display">Page not found</h1>
      <p className="mt-4 max-w-[42ch] text-sm text-muted">That address is not a case.</p>
      <Link href="/" className="btn btn-solid mt-6">
        All cases
      </Link>
    </div>
  );
}
