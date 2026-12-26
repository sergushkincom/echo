import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New comparison · Echo",
  alternates: { canonical: "/new" },
  openGraph: { url: "/new" },
};

export default function NewComparisonLayout({ children }: { children: React.ReactNode }) {
  return children;
}
