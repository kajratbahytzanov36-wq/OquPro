// Node тест-жүгірткісі үшін модуль шешушісі: "@/..." бүркеншік аттары мен
// кеңейтімсіз TypeScript импорттарын (./utils → ./utils.ts) шешеді.
import { register } from "node:module";
register("./resolve-hooks.mjs", import.meta.url);
