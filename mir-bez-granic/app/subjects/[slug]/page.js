import { notFound } from "next/navigation";
import { subjects } from "@/lib/data";
import SubjectTopics from "./SubjectTopics";
export function generateStaticParams() { return subjects.map(s => ({ slug: s.slug })); }
export default function SubjectPage({ params }) {
  if (!subjects.find(x => x.slug === params.slug)) notFound();
  return <SubjectTopics slug={params.slug} />;
}
