import type { Metadata } from "next";
import Link from "next/link";
import { CaseLists } from "@/components/case-lists";
import { CASES } from "@/lib/mock";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function CasesPage() {
  const open = CASES.filter((item) => item.status === "open");
  const closed = CASES.filter((item) => item.status !== "open");

  return (
    <div className="shell py-10 sm:py-14">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.5fr)_18rem]">
        <div>
          <h1 className="type-display">Is it the same song?</h1>
          <p className="type-section mt-3 text-muted">Show the notes, then decide.</p>
        </div>
        <div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-muted">
            Echo compares a work from the catalogue with a new track, finds the matching passages and explains each one. It
            never decides on its own: a person escalates, closes or dismisses the case.
          </p>
          <Link href="/new" className="btn btn-solid mt-5">
            New comparison
          </Link>
        </div>
      </div>

      <CaseLists open={open} closed={closed} />
    </div>
  );
}
