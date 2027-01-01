import type { Metadata } from "next";
import { shareTags } from "@/lib/site";
import { notFound } from "next/navigation";
import { CaseReport } from "@/components/case-report";
import { CASES, getCase } from "@/lib/mock";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASES.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = getCase(id);
  if (!data) return { title: "Case not found · Echo" };
  const title = `${data.reference.title} ↔ ${data.query.title} · Echo`;
  return {
    title,
    alternates: { canonical: `/cases/${id}` },
    openGraph: shareTags(`/cases/${id}`, title),
    twitter: { card: "summary_large_image" },
  };
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = getCase(id);
  if (!data) notFound();
  return <CaseReport data={data} />;
}
