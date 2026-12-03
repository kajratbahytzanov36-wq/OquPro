"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Atom, Bell, Bot, BookOpenCheck, ChevronDown, ClipboardList, Dna, FlaskConical, Gamepad2, GraduationCap, Home, Leaf,
  LibraryBig, LineChart, LogOut, Menu, Microscope, PersonStanding, Search, Settings, Sprout, X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useT, type DictKey } from "@/lib/i18n";
import { ATLAS } from "@/data/atlas";
import { cn } from "@/lib/utils";
import { Avatar, Badge } from "./ui";
import { Logo } from "./logo";
import { levelFor, totalPoints } from "@/lib/points";
import { assignmentDone, assignmentHref, studentAssignments } from "@/lib/assignments";

export const NAV: { href: string; key: DictKey; icon: typeof Home; roles?: ("teacher" | "admin")[] }[] = [
  { href: "/dashboard", key: "nav.dashboard", icon: Home },
  { href: "/ai-teacher", key: "nav.ai", icon: Bot },
  { href: "/bio-class", key: "nav.class", icon: GraduationCap },
  { href: "/human-360", key: "nav.human", icon: PersonStanding },
  { href: "/bio-lab", key: "nav.lab", icon: FlaskConical },
  { href: "/genetic-code", key: "nav.genetic", icon: Dna },
  { href: "/eco-world", key: "nav.eco", icon: Leaf },
  { href: "/micro-world", key: "nav.micro", icon: Microscope },
  { href: "/bio-quest", key: "nav.quest", icon: Gamepad2 },
  { href: "/bio-quiz", key: "nav.quiz", icon: BookOpenCheck },
  { href: "/bio-atlas", key: "nav.atlas", icon: LibraryBig },
  { href: "/bio-research", key: "nav.research", icon: Sprout },
  { href: "/bio-progress", key: "nav.progress", icon: LineChart },
  { href: "/teacher", key: "nav.teacher", icon: ClipboardList, roles: ["teacher", "admin"] },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useStore();
  const t = useT();
  return (
    <nav className="flex h-full flex-col" aria-label="Негізгі навигация">
      <div className="px-4 pb-5 pt-5">
        <Logo href="/dashboard" />
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {NAV.filter((n) => !n.roles || (user && n.roles.includes(user.role as "teacher" | "admin"))).map((n) => {
          const active = pathname === n.href || pathname.startsWith(n.href + "/");
          const I = n.icon;
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                  active ? "bg-gradient-to-r from-brand/25 via-brand/10 to-transparent font-semibold text-ink ring-1 ring-brand/30" : "text-ink-3 hover:bg-white/5 hover:text-ink",
                )}
              >
                <I className={cn("h-[18px] w-[18px] shrink-0 transition", active ? "text-brand" : "text-ink-4 group-hover:text-cyan")} />
                {t(n.key)}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="m-3 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/15 to-violet/10 p-4">
        <Atom className="mb-2 h-6 w-6 text-brand" />
        <p className="text-sm font-semibold text-ink">Білім — болашақтың кілті!</p>
        <p className="mt-0.5 text-xs text-ink-3">Күн сайын 15 минут биология</p>
      </div>
    </nav>
  );
}

function GlobalSearch() {
  const { topics } = useStore();
  const router = useRouter();
  const t = useT();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const tr = topics.filter((x) => x.title.toLowerCase().includes(s) || x.keyTerms.some((k) => k.term.toLowerCase().includes(s))).slice(0, 6)
      .map((x) => ({ href: `/bio-class/lesson/${x.id}`, title: x.title, meta: `${x.grade}-сынып · сабақ` }));
    const ar = ATLAS.filter((a) => a.kazakhName.toLowerCase().includes(s) || a.scientificName.toLowerCase().includes(s)).slice(0, 4)
      .map((a) => ({ href: `/bio-atlas?entry=${a.id}`, title: a.kazakhName, meta: `Атлас · ${a.scientificName}` }));
    return [...tr, ...ar];
  }, [q, topics]);
  return (
    <div ref={ref} className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4" />
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { router.push(results[0].href); setOpen(false); setQ(""); } }}
        placeholder={t("common.search")}
        aria-label="Платформа бойынша іздеу"
        className="h-10 w-full rounded-xl border border-line bg-bg2/80 pl-10 pr-3 text-sm text-ink placeholder:text-ink-4 outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/20"
      />
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-2xl border border-line bg-bg2 shadow-2xl">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-4">Ештеңе табылмады</p>
          ) : (
            results.map((r) => (
              <Link key={r.href} href={r.href} onClick={() => { setOpen(false); setQ(""); }} className="block px-4 py-2.5 hover:bg-white/5">
                <p className="text-sm text-ink">{r.title}</p>
                <p className="text-xs text-ink-4">{r.meta}</p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { user, db } = useStore();
  const [open, setOpen] = useState(false);
  const items = useMemo(() => {
    if (!user) return [];
    if (user.role === "student") {
      const mine = db.data[user.id];
      return studentAssignments(db, user.id)
        .filter((a) => !mine || !assignmentDone(a, user.id, db, mine))
        .slice(0, 6)
        .map((a) => ({ id: a.id, text: `Тапсырма: ${a.title}`, sub: `Мерзімі: ${a.dueDate}`, href: assignmentHref(a) }));
    }
    const myClasses = db.classes.filter((c) => c.teacherId === user.id).map((c) => c.id);
    const myAssign = db.assignments.filter((a) => myClasses.includes(a.classId)).map((a) => a.id);
    return db.submissions
      .filter((s) => myAssign.includes(s.assignmentId) && s.status === "submitted")
      .map((s) => ({ id: s.id, text: `${db.users.find((u) => u.id === s.studentId)?.fullName ?? "Оқушы"} жұмыс тапсырды`, sub: db.assignments.find((a) => a.id === s.assignmentId)?.title ?? "", href: "/teacher?tab=submissions" }));
  }, [user, db]);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative grid h-10 w-10 place-items-center rounded-xl text-ink-2 hover:bg-white/5 hover:text-ink" aria-label={`Хабарламалар: ${items.length}`}>
        <Bell className="h-5 w-5" />
        {items.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{items.length}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-line bg-bg2 shadow-2xl">
          <p className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">Хабарламалар</p>
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-ink-4">Жаңа хабарлама жоқ</p>
          ) : (
            items.map((i) => (
              <Link key={i.id} href={i.href} onClick={() => setOpen(false)} className="block border-b border-line/50 px-4 py-3 last:border-0 hover:bg-white/5">
                <p className="text-sm text-ink">{i.text}</p>
                <p className="text-xs text-ink-4">{i.sub}</p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, data, logout } = useStore();
  const router = useRouter();
  const t = useT();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const lvl = levelFor(totalPoints(data.points)).level;
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white/5" aria-label="Пайдаланушы мәзірі">
        <Avatar name={user.fullName} hue={user.avatarHue} />
        <div className="hidden text-left sm:block">
          <p className="max-w-[140px] truncate text-sm font-semibold text-ink">{user.fullName.split(" ")[0]}</p>
          <p className="text-xs text-ink-3">{t(`role.${user.role}` as DictKey)}</p>
        </div>
        <ChevronDown className="hidden h-4 w-4 text-ink-4 sm:block" />
      </button>
      {open && (
        <div className="absolute right-0 top-14 z-40 w-64 overflow-hidden rounded-2xl border border-line bg-bg2 p-2 shadow-2xl">
          <div className="px-3 py-2">
            <p className="font-semibold text-ink">{user.fullName}</p>
            <p className="truncate text-xs text-ink-4">{user.email}</p>
            {user.role === "student" && <Badge color={lvl.color} className="mt-2">{lvl.name}</Badge>}
          </div>
          <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-white/5">
            <Settings className="h-4 w-4" /> Профиль және параметрлер
          </Link>
          <button
            onClick={async () => { await logout(); router.replace("/login"); }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" /> {t("common.logout")}
          </button>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, user, mode } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);

  useEffect(() => { setDrawer(false); }, [pathname]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-3 text-ink-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
          <p className="text-sm">Жүктелуде...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-bg2/70 backdrop-blur-xl lg:block">
        <Sidebar />
      </aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 border-r border-line bg-bg2">
            <button onClick={() => setDrawer(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-ink-3 hover:bg-white/10" aria-label="Мәзірді жабу">
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/75 px-4 backdrop-blur-xl sm:px-6">
          <button onClick={() => setDrawer(true)} className="rounded-lg p-2 text-ink-2 hover:bg-white/5 lg:hidden" aria-label="Мәзірді ашу">
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden flex-1 sm:block">
            <GlobalSearch />
          </div>
          <div className="flex-1 sm:hidden" />
          {mode === "demo" && (
            <span className="hidden rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 md:inline" title="Деректер тек осы браузерде сақталады">
              ДЕМО РЕЖИМ
            </span>
          )}
          <Notifications />
          <UserMenu />
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

/** Рөлге негізделген қорғаныс */
export function RoleGuard({ roles, children }: { roles: ("student" | "teacher" | "admin")[]; children: ReactNode }) {
  const { user } = useStore();
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-line bg-card/70 p-8 text-center">
        <p className="font-display text-lg font-semibold text-ink">Қол жеткізу шектелген</p>
        <p className="mt-2 text-sm text-ink-3">Бұл бөлім тек {roles.map((r) => (r === "teacher" ? "мұғалімдерге" : r === "admin" ? "әкімшілерге" : "оқушыларға")).join(" және ")} арналған.</p>
        <Link href="/dashboard" className="mt-4 inline-block text-sm text-brand hover:underline">Басты бетке оралу</Link>
      </div>
    );
  }
  return <>{children}</>;
}
