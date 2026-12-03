"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useRef } from "react";
import { games } from "@/lib/data";
import { useApp } from "@/lib/store";
import { PageTitle, Loading, EmptyCard } from "@/components/UI";
import Memory from "@/components/games/Memory";
import Order from "@/components/games/Order";
import MathQuest from "@/components/games/MathQuest";
import Words from "@/components/games/Words";
import Explorer from "@/components/games/Explorer";
import Emotions from "@/components/games/Emotions";
const map = { memory: Memory, order: Order, mathquest: MathQuest, words: Words, explorer: Explorer, emotions: Emotions };
function GameInner() {
  const id = useSearchParams().get("id");
  const g = games.find(x => x.id === id);
  const { ready, profile, progress, recordGame } = useApp();
  const start = useRef(Date.now());
  const onFinish = useCallback(score => { recordGame(id, score, Math.round((Date.now() - start.current) / 1000)); start.current = Date.now(); }, [id, recordGame]);
  if (!g) return <EmptyCard emoji="🎮" title="Игра не найдена"><Link href="/games" className="text-brand-600 font-bold">В игровой центр →</Link></EmptyCard>;
  if (!ready) return <Loading />;
  const C = map[id];
  return <><PageTitle eyebrow={`Игровой центр · ${profile.grade} класс`} title={`${g.emoji} ${g.title}`} description={g.skill} action={<Link href="/games" className="text-brand-600 font-bold text-sm">← Все игры</Link>} />
    <C key={profile.id + profile.grade} grade={profile.grade} onFinish={onFinish} best={progress.games[id]?.best} calm={profile.a11y?.calm} /></>;
}
export default function GamePage() { return <Suspense fallback={<Loading />}><GameInner /></Suspense>; }
