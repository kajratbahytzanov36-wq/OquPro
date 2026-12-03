import "./globals.css";
import { AppShell } from "@/components/AppShell";
export const metadata = { title:"МИР БЕЗ ГРАНИЦ", description:"Инклюзивная цифровая образовательная платформа для 1–4 классов" };
export default function RootLayout({children}) {
  return <html lang="ru"><body><AppShell>{children}</AppShell></body></html>;
}