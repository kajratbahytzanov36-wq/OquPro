import type { Metadata, Viewport } from "next";
import { Inter, Unbounded } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const sans = Inter({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-sans", display: "swap" });
const display = Unbounded({ subsets: ["latin", "cyrillic", "cyrillic-ext"], variable: "--font-display", display: "swap", weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "BIOGENIUS AI — Биологияны жаңа деңгейде үйрен", template: "%s · BIOGENIUS AI" },
  description: "7–11 сынып оқушыларына арналған инновациялық биология білім платформасы: AI мұғалім, виртуалды зертхана, 3D анатомия, генетика, тесттер.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#0B1220", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="kk" className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-screen font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
