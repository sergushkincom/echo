import type { Metadata } from "next";

import { shareTags } from "@/lib/site";

export const metadata: Metadata = {
  title: "New comparison · Echo",
  alternates: { canonical: "/new" },
  openGraph: shareTags("/new", "New comparison · Echo"),
  twitter: { card: "summary_large_image" },
};

export default function NewComparisonLayout({ children }: { children: React.ReactNode }) {
  return children;
}
