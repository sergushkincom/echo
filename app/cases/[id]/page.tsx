import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseReport } from "@/components/case-report";
import { CASES, getCase } from "@/lib/mock";

export function generateStaticParams() {
  return CASES.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const data = getCase(id);
  return { title: data ? `${data.reference.title} ↔ ${data.query.title} · Symphony` : "Case not found · Symphony" };
}

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = getCase(id);
  if (!data) notFound();
  return <CaseReport data={data} />;
}
