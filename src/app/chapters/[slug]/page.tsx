import { notFound } from "next/navigation";
import { CHAPTERS, chapterBySlug } from "@/data/chapters";
import { ChapterView } from "@/components/ChapterView";

export function generateStaticParams() {
  return CHAPTERS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = chapterBySlug(slug);
  return {
    title: meta ? `${meta.number}. ${meta.title} · SDA Exam Prep` : "SDA Exam Prep",
  };
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!chapterBySlug(slug)) notFound();
  return <ChapterView slug={slug} />;
}
