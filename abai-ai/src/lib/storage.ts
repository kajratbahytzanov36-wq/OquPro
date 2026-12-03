/**
 * Қауіпсіз сақтау орны: localStorage/sessionStorage тыйым салынған ортада (sandbox iframe,
 * жеке режим) қате лақтырмайды, оның орнына жадта (memory) сақтайды.
 */
const memory = new Map<string, string>();

function make(kind: 'localStorage' | 'sessionStorage') {
  const get = (): Storage | null => {
    try {
      const s = window[kind];
      const probe = '__abai_probe__';
      s.setItem(probe, '1');
      s.removeItem(probe);
      return s;
    } catch {
      return null;
    }
  };
  let cached: Storage | null | undefined;
  const store = () => (cached === undefined ? (cached = get()) : cached);
  const prefix = kind === 'sessionStorage' ? 's:' : 'l:';
  return {
    getItem(key: string): string | null {
      try { const s = store(); if (s) return s.getItem(key); } catch { /* жадқа түсеміз */ }
      return memory.get(prefix + key) ?? null;
    },
    setItem(key: string, value: string) {
      try { const s = store(); if (s) { s.setItem(key, value); return; } } catch { /* жадқа түсеміз */ }
      memory.set(prefix + key, value);
    },
    removeItem(key: string) {
      try { store()?.removeItem(key); } catch { /* noop */ }
      memory.delete(prefix + key);
    },
  };
}

export const local = make('localStorage');
export const session = make('sessionStorage');
