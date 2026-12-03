"use client";
import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";

const KEY = "mbg-state-v1";
export const defaultA11y = { large: false, contrast: false, calm: false, audio: false, dyslexia: false };
export const avatars = ["😊", "🦊", "🐼", "🐯", "🐸", "🦄", "🐻", "🐱", "🐶", "🚀", "⭐", "🌈"];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function newProfile(name = "Ученик", grade = 2, avatar = "😊") {
  return { id: "p" + uid(), name, grade, avatar, a11y: { ...defaultA11y }, weeklyGoal: 5, created: Date.now() };
}
export function emptyProgress() {
  return { lessons: {}, games: {}, history: [], seconds: 0, retries: 0, miro: 0, goals: [], notes: [], seenAch: [] };
}
function initialState() {
  const p = newProfile("Ученик", 2, "😊");
  return { v: 1, profiles: [p], activeId: p.id, role: "student", pin: "", progress: { [p.id]: emptyProgress() }, works: { [p.id]: [] }, assignments: [], messages: [] };
}

function load() {
  try { const raw = window.localStorage.getItem(KEY); return raw ? normalize(JSON.parse(raw)) : null; } catch { return null; }
}
function normalize(s) {
  try {
    if (!s || !Array.isArray(s.profiles) || !s.profiles.length) return null;
    // мягкая миграция: досоздаём отсутствующие поля
    const base = initialState();
    s.progress = s.progress || {}; s.works = s.works || {};
    s.assignments = s.assignments || []; s.messages = s.messages || [];
    s.role = s.role || "student"; s.pin = s.pin || "";
    for (const p of s.profiles) {
      p.a11y = { ...defaultA11y, ...(p.a11y || {}) };
      p.weeklyGoal = p.weeklyGoal || 5;
      s.progress[p.id] = { ...emptyProgress(), ...(s.progress[p.id] || {}) };
      s.works[p.id] = s.works[p.id] || [];
    }
    if (!s.profiles.find(p => p.id === s.activeId)) s.activeId = s.profiles[0].id;
    return { ...base, ...s };
  } catch { return null; }
}

const Ctx = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const first = useRef(true);

  useEffect(() => { const s = load(); if (s) setState(s); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    if (first.current) { first.current = false; return; }
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); setStorageOk(true); }
    catch { setStorageOk(false); }
  }, [state, ready]);

  const update = useCallback(fn => setState(prev => { const d = structuredClone(prev); fn(d); return d; }), []);

  const profile = state.profiles.find(p => p.id === state.activeId) || state.profiles[0];
  const progress = state.progress[profile.id] || emptyProgress();
  const works = state.works[profile.id] || [];

  const actions = {
    update,
    setRole: role => update(d => { d.role = role; }),
    setPin: pin => update(d => { d.pin = pin; }),
    switchProfile: id => update(d => { d.activeId = id; }),
    addProfile: (name, grade, avatar) => {
      const p = newProfile(name, grade, avatar);
      update(d => { d.profiles.push(p); d.progress[p.id] = emptyProgress(); d.works[p.id] = []; });
      return p.id;
    },
    removeProfile: id => update(d => {
      if (d.profiles.length <= 1) return;
      d.profiles = d.profiles.filter(p => p.id !== id);
      delete d.progress[id]; delete d.works[id];
      d.assignments = d.assignments.map(a => ({ ...a, to: a.to.filter(x => x !== id) })).filter(a => a.to.length);
      if (d.activeId === id) d.activeId = d.profiles[0].id;
    }),
    setProfile: (patch, id) => update(d => { const p = d.profiles.find(x => x.id === (id || d.activeId)); if (p) Object.assign(p, patch); }),
    setA11y: (patch, id) => update(d => { const p = d.profiles.find(x => x.id === (id || d.activeId)); if (p) p.a11y = { ...p.a11y, ...patch }; }),
    recordLesson: (key, correct, total, seconds) => update(d => {
      const pr = d.progress[d.activeId];
      const score = total ? correct / total : 0;
      const stars = score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1;
      const old = pr.lessons[key] || { best: 0, stars: 0, attempts: 0 };
      pr.lessons[key] = { best: Math.max(old.best, score), stars: Math.max(old.stars, stars), attempts: old.attempts + 1, last: Date.now(), correct: (old.correct || 0) + correct };
      pr.history.push({ t: Date.now(), kind: "lesson", key, score });
      pr.seconds += Math.min(seconds || 0, 3600);
      if (pr.history.length > 500) pr.history = pr.history.slice(-500);
    }),
    recordGame: (id, score, seconds) => update(d => {
      const pr = d.progress[d.activeId];
      const old = pr.games[id] || { best: 0, plays: 0 };
      pr.games[id] = { best: Math.max(old.best, score), plays: old.plays + 1, last: Date.now() };
      pr.history.push({ t: Date.now(), kind: "game", key: id, score });
      pr.seconds += Math.min(seconds || 0, 3600);
      if (pr.history.length > 500) pr.history = pr.history.slice(-500);
    }),
    addRetry: () => update(d => { d.progress[d.activeId].retries += 1; }),
    miroAsked: () => update(d => { d.progress[d.activeId].miro += 1; }),
    markSeen: ids => update(d => { const pr = d.progress[d.activeId]; pr.seenAch = [...new Set([...pr.seenAch, ...ids])]; }),
    addWork: w => update(d => { const list = d.works[d.activeId]; list.unshift({ id: uid(), date: Date.now(), ...w }); if (list.length > 30) list.length = 30; }),
    removeWork: id => update(d => { d.works[d.activeId] = d.works[d.activeId].filter(w => w.id !== id); }),
    addAssignment: (key, to, note) => update(d => { d.assignments.unshift({ id: uid(), key, to, note, date: Date.now() }); }),
    removeAssignment: id => update(d => { d.assignments = d.assignments.filter(a => a.id !== id); }),
    addMessage: (from, childId, text) => update(d => { d.messages.push({ id: uid(), from, childId, text, date: Date.now() }); }),
    addGoal: (childId, text) => update(d => { d.progress[childId].goals.push({ id: uid(), text, done: false, date: Date.now() }); }),
    toggleGoal: (childId, id) => update(d => { const g = d.progress[childId].goals.find(x => x.id === id); if (g) g.done = !g.done; }),
    removeGoal: (childId, id) => update(d => { d.progress[childId].goals = d.progress[childId].goals.filter(x => x.id !== id); }),
    addNote: (childId, text) => update(d => { d.progress[childId].notes.unshift({ id: uid(), text, date: Date.now() }); }),
    removeNote: (childId, id) => update(d => { d.progress[childId].notes = d.progress[childId].notes.filter(x => x.id !== id); }),
    resetProgress: id => update(d => { const pid = id || d.activeId; d.progress[pid] = emptyProgress(); d.works[pid] = []; }),
    resetAll: () => setState(initialState()),
    importState: obj => { const s = normalize(structuredClone(obj)); if (s) setState(s); return !!s; },
  };

  return <Ctx.Provider value={{ state, ready, storageOk, profile, progress, works, ...actions }}>{children}</Ctx.Provider>;
}

export function useApp() { return useContext(Ctx); }

export const roleNames = { student: "Ученик", teacher: "Учитель", parent: "Родитель", specialist: "Специалист" };
