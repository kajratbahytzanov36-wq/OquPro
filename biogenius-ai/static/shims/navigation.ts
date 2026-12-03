import { NotFoundSignal, useRouterState } from "../router";

export function useRouter() {
  const r = useRouterState();
  return { push: (h: string) => r.navigate(h), replace: (h: string) => r.navigate(h, true), back: r.back, refresh: () => {}, prefetch: () => {} };
}
export const usePathname = () => useRouterState().path;
export const useSearchParams = () => useRouterState().search;
export function useParams<T extends Record<string, string>>(): T {
  return useRouterState().params as T;
}
export function notFound(): never {
  throw new NotFoundSignal("not found");
}
export function redirect(): never {
  throw new Error("redirect қолдау көрсетілмейді");
}
