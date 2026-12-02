import { Component, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PortraitHead } from './PortraitHead';
import { GLBHead } from './GLBHead';
import { avatarState, detectDefaultModel, subscribeAvatar } from './avatarStore';
import { onSpeakingChange } from '../../lib/speech';
import portrait from '../../lib/portrait';

/** Суреттегідей алтын ұшқындар (embers) */
function Embers({ count = 70 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
      positions[i * 3 + 2] = Math.random() * 1.6 - 0.4;
      speeds[i] = 0.05 + Math.random() * 0.15;
    }
    return { positions, speeds };
  }, [count]);
  useFrame((_, dt) => {
    const attr = ref.current?.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!attr) return;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + speeds[i] * dt;
      if (y > 1.9) y = -1.9;
      attr.setY(i, y);
      attr.setX(i, attr.getX(i) + Math.sin(y * 3 + i) * 0.0015);
    }
    attr.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#F0A848" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
    </points>
  );
}

class GLBBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('GLB жүктелмеді, портрет қолданылады', e); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function useWebGL() {
  return useMemo(() => {
    try {
      const c = document.createElement('canvas');
      return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { return false; }
  }, []);
}

export function useAvatarModel() {
  return useSyncExternalStore(subscribeAvatar, () => avatarState.modelUrl);
}

export function AbaiAvatar({ listening = false, className = '', embers = true }: { listening?: boolean; className?: string; embers?: boolean }) {
  const modelUrl = useAvatarModel();
  const webgl = useWebGL();
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => { detectDefaultModel(); }, []);
  useEffect(() => onSpeakingChange(setSpeaking), []);

  const fallbackImg = (
    <img src={portrait} alt="Абай Құнанбайұлы" className="h-full w-full object-cover" />
  );

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#22395a_0%,#101B2C_70%)]" />
      {webgl ? (
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0.05, 5], fov: 28 }} gl={{ antialias: true, alpha: true }} className="!absolute inset-0">
          <ambientLight intensity={0.9} />
          <directionalLight position={[2, 3, 4]} intensity={1.2} color="#ffe2b0" />
          <Suspense fallback={null}>
            {modelUrl ? (
              <GLBBoundary fallback={<PortraitHead listening={listening} />}>
                <GLBHead url={modelUrl} listening={listening} />
              </GLBBoundary>
            ) : (
              <PortraitHead listening={listening} />
            )}
          </Suspense>
          {embers && <Embers />}
        </Canvas>
      ) : (
        fallbackImg
      )}
      {/* Сөйлеу / тыңдау индикаторы */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        {(speaking || listening) && (
          <div className="flex items-center gap-2 rounded-full border border-gold/40 bg-navy-900/80 px-3 py-1 text-xs text-gold-light backdrop-blur">
            <span className="flex h-3 items-end gap-0.5">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="w-0.5 animate-pulse rounded bg-gold" style={{ height: `${6 + ((i * 5) % 7)}px`, animationDelay: `${i * 120}ms` }} />
              ))}
            </span>
            {listening ? 'Абай тыңдап отыр…' : 'Абай сөйлеп тұр…'}
          </div>
        )}
      </div>
    </div>
  );
}
