/** Аватар моделінің көзі: пайдаланушы жүктеген GLB, public/models/abai.glb немесе фото-портрет placeholder */
type L = () => void;
const listeners = new Set<L>();
export const avatarState = {
  modelUrl: null as string | null,
  modelName: null as string | null,
  checked: false,
};

export function subscribeAvatar(fn: L) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
const emit = () => listeners.forEach((l) => l());

export function setModelFile(file: File | null) {
  if (avatarState.modelUrl?.startsWith('blob:')) URL.revokeObjectURL(avatarState.modelUrl);
  avatarState.modelUrl = file ? URL.createObjectURL(file) : null;
  avatarState.modelName = file?.name ?? null;
  emit();
}

/** public/models/abai.glb бар болса — автоматты қосу */
export async function detectDefaultModel() {
  if (avatarState.checked || import.meta.env.VITE_STATIC) return;
  avatarState.checked = true;
  try {
    const res = await fetch('/models/abai.glb', { method: 'HEAD' });
    const type = res.headers.get('content-type') || '';
    if (res.ok && !type.includes('text/html')) {
      avatarState.modelUrl = '/models/abai.glb';
      avatarState.modelName = 'abai.glb';
      emit();
    }
  } catch { /* модель жоқ — портрет қолданылады */ }
}
