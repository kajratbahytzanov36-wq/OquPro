import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Center } from '@react-three/drei';
import * as THREE from 'three';
import { lipSync } from '../../lib/speech';

/**
 * GLB/GLTF 3D модель. ARKit / Ready Player Me / Oculus viseme морф-таргеттерін автоматты табады:
 *  ауыз: jawOpen, mouthOpen, viseme_aa, viseme_O, A ;  көз: eyeBlinkLeft/Right, blink ;  бас сүйегі: "Head".
 */
export function GLBHead({ url, listening = false }: { url: string; listening?: boolean }) {
  const { scene } = useGLTF(url);
  const root = useRef<THREE.Group>(null);
  const mouth = useRef(0);
  const blink = useRef({ value: 0, next: 2, start: -1 });

  const rig = useMemo(() => {
    const mouthTargets: { mesh: THREE.Mesh; index: number; weight: number }[] = [];
    const blinkTargets: { mesh: THREE.Mesh; index: number }[] = [];
    let head: THREE.Object3D | null = null;
    scene.traverse((o) => {
      if (!head && /head/i.test(o.name) && (o as THREE.Bone).isBone) head = o;
      const m = o as THREE.Mesh;
      if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) {
        for (const [name, index] of Object.entries(m.morphTargetDictionary)) {
          if (/^(jawopen|mouthopen|viseme_aa)$/i.test(name)) mouthTargets.push({ mesh: m, index, weight: 1 });
          else if (/^(viseme_o|viseme_e|a)$/i.test(name)) mouthTargets.push({ mesh: m, index, weight: 0.4 });
          if (/blink/i.test(name)) blinkTargets.push({ mesh: m, index });
        }
      }
    });
    // Модельді көрініске сыйғызу
    const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());
    const s = 2.2 / Math.max(size.y, size.x, 0.0001);
    scene.scale.setScalar(s);
    return { mouthTargets, blinkTargets, head: head as THREE.Object3D | null };
  }, [scene]);

  useEffect(() => () => { useGLTF.clear(url); }, [url]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const target = lipSync.speaking ? lipSync.value : 0;
    mouth.current += (target - mouth.current) * Math.min(1, dt * 18);
    rig.mouthTargets.forEach(({ mesh, index, weight }) => { mesh.morphTargetInfluences![index] = mouth.current * weight; });

    const b = blink.current;
    if (b.start < 0 && t > b.next) b.start = t;
    if (b.start >= 0) {
      const p = (t - b.start) / 0.16;
      b.value = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
      if (p >= 1) { b.start = -1; b.value = 0; b.next = t + 2.2 + Math.random() * 3.5; }
    }
    rig.blinkTargets.forEach(({ mesh, index }) => { mesh.morphTargetInfluences![index] = b.value; });

    const target3 = rig.head || root.current;
    if (target3) {
      target3.rotation.y = Math.sin(t * 0.35) * 0.08 + (listening ? 0.12 : 0);
      target3.rotation.x = Math.sin(t * 0.5) * 0.03 + Math.sin(t * 2.3) * mouth.current * 0.05;
    }
  });

  return (
    <group ref={root}>
      <Center><primitive object={scene} /></Center>
    </group>
  );
}
