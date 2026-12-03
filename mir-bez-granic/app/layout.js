import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { AppProvider } from "@/lib/store";
export const metadata = { title: "МИР БЕЗ ГРАНИЦ", description: "Инклюзивная цифровая образовательная платформа для 1–4 классов" };
export default function RootLayout({ children }) {
  return <html lang="ru"><body><AppProvider><AppShell>{children}</AppShell></AppProvider></body></html>;
}
