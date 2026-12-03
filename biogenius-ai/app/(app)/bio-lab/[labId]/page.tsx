"use client";
import { notFound, useParams } from "next/navigation";
import { LABS } from "@/data/labs";
import { LAB_COMPONENTS } from "@/components/labs/sims";

export default function LabPage() {
  const { labId } = useParams<{ labId: string }>();
  const lab = LABS.find((l) => l.id === labId);
  const C = LAB_COMPONENTS[labId];
  if (!lab || !C) notFound();
  return <C lab={lab} />;
}
