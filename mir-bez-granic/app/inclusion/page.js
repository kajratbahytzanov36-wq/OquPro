"use client";
import { useApp, defaultA11y } from "@/lib/store";
import { PageTitle, SpeakButton, Btn, Pill } from "@/components/UI";

const opts = [
  ["large", "Крупный текст", "Весь сайт становится крупнее примерно на 20%"],
  ["contrast", "Высокая контрастность", "Чёрный текст, чёткие рамки, тёмно-синие кнопки"],
  ["calm", "Спокойный режим", "Без анимаций и ярких фонов — меньше отвлекающих деталей"],
  ["dyslexia", "Удобное чтение", "Простой шрифт, увеличенные интервалы между буквами и строками"],
  ["audio", "Озвучивание заданий", "Вопросы и подсказки в уроках читаются вслух автоматически"],
];
const presets = [
  ["👁️", "Слабое зрение", { large: true, contrast: true, audio: true }],
  ["📖", "Трудности чтения", { dyslexia: true, audio: true }],
  ["🧘", "Особенности внимания", { calm: true }],
  ["🌙", "Сенсорная чувствительность", { calm: true, contrast: false }],
];

export default function Inclusion() {
  const { profile, setA11y } = useApp();
  const a = profile.a11y;
  const on = Object.values(a).filter(Boolean).length;
  return <><PageTitle photo="grade3" alt="Дети учатся вместе" eyebrow="Доступность для каждого" title="Инклюзивный кабинет" description={`Настройки профиля «${profile.name}». Они сразу применяются ко всему сайту и сохраняются.`} />
    <div className="grid lg:grid-cols-2 gap-5">
      <div className="card p-6 space-y-5">
        <div className="flex justify-between items-center"><h2 className="font-black text-xl">Мои настройки</h2><Pill tone={on ? "green" : "slate"}>Включено: {on}</Pill></div>
        {opts.map(([k, t, d]) => <label key={k} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 cursor-pointer">
          <span><b>{t}</b><small className="block text-slate-500 mt-1">{d}</small></span>
          <input type="checkbox" checked={!!a[k]} onChange={e => setA11y({ [k]: e.target.checked })} className="w-6 h-6 accent-blue-600 shrink-0" />
        </label>)}
        <Btn tone="ghost" onClick={() => setA11y({ ...defaultA11y })}>Сбросить всё</Btn>
      </div>
      <div className="space-y-5">
        <div className="card p-6">
          <h2 className="font-black text-xl">Готовые наборы</h2>
          <p className="text-sm text-slate-500 mt-1">Один клик — и подходящие режимы включены. Потом их можно изменить вручную.</p>
          <div className="grid grid-cols-2 gap-3 mt-4">{presets.map(([e, t, p]) => <button key={t} onClick={() => setA11y({ ...defaultA11y, ...p })} className="rounded-xl bg-brand-50 text-brand-800 p-4 text-left font-bold hover:bg-brand-100"><span className="text-2xl">{e}</span><span className="block mt-1 text-sm">{t}</span></button>)}</div>
        </div>
        <div className="card p-6">
          <div className="text-5xl">🧸</div>
          <h2 className="font-black text-xl mt-3">Проверь, как удобнее</h2>
          <p className="text-slate-600 mt-2">Привет! Это пример учебного текста. Включай и выключай режимы слева — и смотри, как меняется страница.</p>
          <SpeakButton className="mt-4" text="Привет! Это пример учебного текста. Если тебя хорошо слышно — озвучивание работает." label="Проверить озвучивание" />
        </div>
        <div className="card p-6">
          <h2 className="font-black text-lg">Что ещё помогает</h2>
          <ul className="text-sm text-slate-600 mt-3 space-y-2 list-disc pl-5">
            <li>Всё управляется с клавиатуры: Tab — переход, Enter — нажатие, в уроках 1–4 — выбор ответа.</li>
            <li>В каждом уроке есть кнопка «Прочитать вслух».</li>
            <li>Ошибка не снижает настроение: МИРО даёт подсказку и разрешает попробовать ещё раз.</li>
            <li>Нет таймеров в уроках — учись в своём темпе. Таймер есть только в игре «Математический квест».</li>
            <li>Специалист сопровождения может настроить режимы для ребёнка в своём кабинете.</li>
          </ul>
        </div>
      </div>
    </div></>;
}
