// BIOGENIUS AI-дың бір файлдық HTML демо нұсқасын жинау: dist/biogenius-ai.html
// Қолдануы: npm run build:html
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist");
mkdirSync(dist, { recursive: true });

execFileSync("npx", ["tailwindcss", "-c", "tailwind.config.ts", "-i", "app/globals.css", "-o", "dist/app.css", "--minify"], { cwd: root, stdio: "inherit" });

const shim = (f) => path.join(root, "static/shims", f);
const res = await build({
  entryPoints: [path.join(root, "static/entry.tsx")],
  bundle: true, minify: true, format: "iife", target: "es2020", jsx: "automatic", write: false, legalComments: "none",
  tsconfig: path.join(root, "tsconfig.json"),
  alias: { "next/link": shim("link.tsx"), "next/navigation": shim("navigation.ts"), "next/dynamic": shim("dynamic.tsx") },
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SUPABASE_URL": '""', "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""' },
  banner: { js: "var process=globalThis.process||{env:{}};" },
  logLevel: "warning",
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = readFileSync(path.join(dist, "app.css"), "utf8").replace(/<\/style/gi, "<\\/style");

const html = `<title>BIOGENIUS AI</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap">
<style>:root{--font-sans:"Inter",system-ui,sans-serif;--font-display:"Unbounded","Inter",sans-serif;color-scheme:dark}html,body{background:#0B1220}body{font-size:16px}</style>
<style>${css}</style>
<p id="boot" style="color:#94A3B8;font:16px system-ui;padding:40px;text-align:center">BIOGENIUS AI жүктелуде…</p>
<div id="root" class="min-h-screen font-sans"></div>
<script>${js}</script>
`;
writeFileSync(path.join(dist, "biogenius-ai.html"), html);
console.log(`dist/biogenius-ai.html — ${(html.length / 1024 / 1024).toFixed(2)} MB`);
