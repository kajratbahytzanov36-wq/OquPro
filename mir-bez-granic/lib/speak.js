export function canSpeak() { return typeof window !== "undefined" && "speechSynthesis" in window; }
export function speak(text) {
  try {
    if (!canSpeak() || !text) return false;
    const s = window.speechSynthesis;
    s.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ""));
    u.lang = "ru-RU"; u.rate = 0.9;
    const v = s.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith("ru"));
    if (v) u.voice = v;
    s.speak(u);
    return true;
  } catch { return false; }
}
export function stopSpeak() { try { window.speechSynthesis?.cancel(); } catch {} }
