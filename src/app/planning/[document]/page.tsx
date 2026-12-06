import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewDocument } from "@/components/review-document";
import { documents, isDocumentId } from "@/lib/review-plan";

type DocumentPage = { params: Promise<{ document: string }> };

export function generateStaticParams() {
  return documents.map((item) => ({ document: item.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: DocumentPage): Promise<Metadata> {
  const { document } = await params;
  const item = documents.find((entry) => entry.id === document);
  return item ? { title: item.title.en, description: item.summary.en } : {};
}

export default async function PlanningDocumentPage({ params }: DocumentPage) {
  const { document } = await params;
  if (!isDocumentId(document)) notFound();
  return <ReviewDocument id={document} />;
}
