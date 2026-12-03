"use client";
// ─── Бір файлдық HTML нұсқасына арналған жадтағы маршрутизатор ─────
// Next.js маршрутизаторының орнына: next/link, next/navigation
// шимдері осы контекстті пайдаланады.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";

export class NotFoundSignal extends Error {}

interface RouterState {
  path: string;
  search: URLSearchParams;
  params: Record<string, string>;
  navigate: (href: string, replace?: boolean) => void;
  back: () => void;
}
export const RouterCtx = createContext<RouterState | null>(null);
export const useRouterState = () => {
  const r = useContext(RouterCtx);
  if (!r) throw new Error("Router жоқ");
  return r;
};

function split(href: string) {
  const [pathAndQuery, hash = ""] = href.split("#");
  const [path, query = ""] = pathAndQuery.split("?");
  return { path: path || "/", query, hash };
}

export interface Route { pattern: string; component: ComponentType; layout?: ComponentType<{ children: ReactNode }> }

function match(routes: Route[], path: string) {
  for (const r of routes) {
    const ps = r.pattern.split("/").filter(Boolean);
    const xs = path.split("/").filter(Boolean);
    if (ps.length !== xs.length) continue;
    const params: Record<string, string> = {};
    if (ps.every((p, i) => (p.startsWith(":") ? ((params[p.slice(1)] = decodeURIComponent(xs[i])), true) : p === xs[i]))) return { route: r, params };
  }
  return null;
}

export function MemoryRouter({ routes, notFound: NotFound, initial = "/" }: { routes: Route[]; notFound: ComponentType; initial?: string }) {
  const [stack, setStack] = useState<string[]>([initial]);
  const href = stack[stack.length - 1];
  const { path, query, hash } = split(href);

  const navigate = useCallback((to: string, replace = false) => {
    if (to.startsWith("#")) {
      document.getElementById(to.slice(1))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setStack((s) => (replace ? [...s.slice(0, -1), to] : [...s, to].slice(-50)));
  }, []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);

  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    else window.scrollTo(0, 0);
  }, [href, hash]);

  // Қарапайым <a href="/..."> сілтемелерін де ұстау
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest("a");
      const h = a?.getAttribute("href");
      if (!a || !h || a.target === "_blank" || /^[a-z]+:/i.test(h)) return;
      e.preventDefault();
      navigate(h);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  const m = match(routes, path);
  const value = useMemo<RouterState>(() => ({ path, search: new URLSearchParams(query), params: m?.params ?? {}, navigate, back }), [path, query, m?.params, navigate, back]);
  const Page = m?.route.component;
  const Layout = m?.route.layout;
  const page = Page ? <NotFoundBoundary key={href} fallback={<NotFound />}><Page /></NotFoundBoundary> : <NotFound />;
  return <RouterCtx.Provider value={value}>{Layout && Page ? <Layout>{page}</Layout> : page}</RouterCtx.Provider>;
}

import { Component } from "react";
class NotFoundBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { nf: boolean }> {
  state = { nf: false };
  static getDerivedStateFromError(e: unknown) {
    if (e instanceof NotFoundSignal) return { nf: true };
    throw e;
  }
  render() {
    return this.state.nf ? this.props.fallback : this.props.children;
  }
}
