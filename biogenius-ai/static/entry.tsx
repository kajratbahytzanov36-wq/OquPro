// ─── BIOGENIUS AI: бір файлдық HTML демо нұсқасының кіру нүктесі ─────
// Сервер жоқ: деректер браузерде, BIO AI — демо-ассистент (жергілікті).
import { createRoot } from "react-dom/client";
import { demoAnswer } from "@/lib/ai-demo";
import { Providers } from "@/components/providers";
import { MemoryRouter, type Route } from "./router";

import Landing from "@/app/page";
import NotFound from "@/app/not-found";
import AuthLayout from "@/app/(auth)/layout";
import AppLayout from "@/app/(app)/layout";
import Login from "@/app/(auth)/login/page";
import Register from "@/app/(auth)/register/page";
import Dashboard from "@/app/(app)/dashboard/page";
import AiTeacher from "@/app/(app)/ai-teacher/page";
import BioClass from "@/app/(app)/bio-class/page";
import BioClassGrade from "@/app/(app)/bio-class/[grade]/page";
import Lesson from "@/app/(app)/bio-class/lesson/[topicId]/page";
import Human360 from "@/app/(app)/human-360/page";
import BioLab from "@/app/(app)/bio-lab/page";
import Lab from "@/app/(app)/bio-lab/[labId]/page";
import Genetic from "@/app/(app)/genetic-code/page";
import Eco from "@/app/(app)/eco-world/page";
import Micro from "@/app/(app)/micro-world/page";
import Quest from "@/app/(app)/bio-quest/page";
import Quiz from "@/app/(app)/bio-quiz/page";
import Atlas from "@/app/(app)/bio-atlas/page";
import Research from "@/app/(app)/bio-research/page";
import Progress from "@/app/(app)/bio-progress/page";
import Teacher from "@/app/(app)/teacher/page";
import Settings from "@/app/(app)/settings/page";

// /api/* сұрауларын жергілікті түрде өңдеу (сервер жоқ — тек демо режим)
const realFetch = window.fetch.bind(window);
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith("/api/health")) return json({ ai: "demo", supabase: "demo" });
  if (url.startsWith("/api/ai")) {
    if (!init || (init.method ?? "GET").toUpperCase() === "GET") return json({ mode: "demo" });
    const body = JSON.parse(String(init.body ?? "{}")) as { grade?: number; messages?: { role: string; content: string }[] };
    const last = [...(body.messages ?? [])].reverse().find((m) => m.role === "user");
    await new Promise((r) => setTimeout(r, 400));
    return json({ mode: "demo", content: demoAnswer(last?.content ?? "", (body.grade ?? 8) as 7) });
  }
  return realFetch(input, init);
};

const routes: Route[] = [
  { pattern: "/", component: Landing },
  { pattern: "/login", component: Login, layout: AuthLayout },
  { pattern: "/register", component: Register, layout: AuthLayout },
  ...([
    ["/dashboard", Dashboard], ["/ai-teacher", AiTeacher], ["/bio-class", BioClass], ["/bio-class/lesson/:topicId", Lesson],
    ["/bio-class/:grade", BioClassGrade], ["/human-360", Human360], ["/bio-lab", BioLab], ["/bio-lab/:labId", Lab],
    ["/genetic-code", Genetic], ["/eco-world", Eco], ["/micro-world", Micro], ["/bio-quest", Quest], ["/bio-quiz", Quiz],
    ["/bio-atlas", Atlas], ["/bio-research", Research], ["/bio-progress", Progress], ["/teacher", Teacher], ["/settings", Settings],
  ] as const).map(([pattern, component]) => ({ pattern, component, layout: AppLayout })),
];

// CSV жүктеу: артефакт көрсеткішінде тек "downloads" мүмкіндігі арқылы жұмыс істейді
type DL = { save: (o: { filename: string; data: Blob }) => Promise<unknown> } | null;
const dlP: Promise<DL> | null = (window as unknown as { claude?: { use?: (n: string) => Promise<DL> } }).claude?.use?.("downloads") ?? null;
function notify(text: string) {
  const el = document.createElement("div");
  el.textContent = text;
  el.setAttribute("role", "status");
  el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:90vw;background:#0B1626;color:#fff;border:1px solid #17A884;padding:10px 14px;border-radius:10px;font:14px Inter,system-ui,sans-serif";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}
(globalThis as { __biogeniusSave?: (name: string, data: Blob) => void }).__biogeniusSave = (filename, data) => {
  if (!dlP) {
    // Артефакттан тыс (кәдімгі браузер): қарапайым сілтеме арқылы жүктеу
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  dlP
    .then((d) => {
      if (!d) { notify("Бұл көріністе файл жүктеу қолжетімсіз."); return; }
      return d.save({ filename, data }).catch((e: { code?: string }) => {
        if (e?.code === "declined") return;
        if (e?.code === "rate_limited") notify("Біраз күтіп, қайта басыңыз.");
        else if (e?.code === "host_unavailable") notify("Файлды сақтау үшін артефактты браузерде немесе компьютерде ашыңыз.");
        else notify("Файлды сақтау мүмкін болмады.");
      });
    })
    .catch(() => notify("Файлды сақтау мүмкін болмады."));
};

document.getElementById("boot")?.remove();
createRoot(document.getElementById("root")!).render(
  <Providers>
    <MemoryRouter routes={routes} notFound={NotFound} />
  </Providers>,
);
