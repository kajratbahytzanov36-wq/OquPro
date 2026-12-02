import { useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { lipSync } from '../../lib/speech';
import portrait from '../../lib/portrait';

/**
 * Тіркелген Абай суретінен жасалған 2.5D/3D бас (placeholder).
 * Шейдер: жақтың төмен түсуі (ерін синхроны), көздің жыпылықтауы, беттің көлемді иілуі.
 * Координаталар src/assets/abai-portrait.jpg (600×675) бойынша өлшенген.
 */
const vertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uTalk;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Цилиндрлік иілу + бет аймағының көлемі
    p.z += -0.22 * p.x * p.x;
    vec2 fc = uv - vec2(0.5, 0.72);
    p.z += 0.28 * exp(-(fc.x * fc.x * 28.0 + fc.y * fc.y * 18.0));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D map;
  uniform float uMouth;
  uniform float uBlink;
  uniform float uTime;
  varying vec2 vUv;
  const vec2 MOUTH = vec2(0.497, 0.681);
  const vec2 EYE_L = vec2(0.443, 0.776);
  const vec2 EYE_R = vec2(0.552, 0.778);

  float ell(vec2 p, vec2 c, vec2 r) { vec2 d = (p - c) / r; return dot(d, d); }

  vec3 blinkEye(vec3 col, vec2 uv, vec2 eye) {
    float m = 1.0 - smoothstep(0.45, 1.0, ell(uv, eye, vec2(0.03, 0.014)));
    vec3 lid = texture2D(map, vec2(uv.x, eye.y + 0.018 + (uv.y - eye.y) * 0.25)).rgb * 0.92;
    return mix(col, lid, m * uBlink);
  }

  void main() {
    vec2 uv = vUv;
    float open = uMouth * 0.016;
    // Жақ аймағы: ауыздан төмен, сақалмен бірге
    float jaw = 1.0 - smoothstep(0.55, 1.0, ell(uv, vec2(MOUTH.x, MOUTH.y - 0.085), vec2(0.1, 0.12)));
    float below = 1.0 - smoothstep(MOUTH.y - 0.012, MOUTH.y + 0.002, uv.y);
    float d = open * jaw * below;
    vec4 col = texture2D(map, uv + vec2(0.0, d));

    // Ауыз қуысы: жақ ашылған аралықта қараңғы, жұмсақ шекаралы эллипс
    float h = max(open * 0.6, 0.0001);
    float cav = 1.0 - smoothstep(0.35, 1.0, ell(uv, vec2(MOUTH.x, MOUTH.y - h), vec2(0.024 + open * 0.25, h)));
    vec3 inner = col.rgb * vec3(0.18, 0.08, 0.07);
    col.rgb = mix(col.rgb, inner, cav * smoothstep(0.05, 0.35, uMouth));

    col.rgb = blinkEye(col.rgb, uv, EYE_L);
    col.rgb = blinkEye(col.rgb, uv, EYE_R);

    // Жиектерді фонмен жұмсақ біріктіру
    float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.95, uv.y);
    col.rgb = mix(vec3(0.063, 0.106, 0.173), col.rgb, edge);
    // Жылы жарық
    col.rgb *= 1.0 + 0.05 * sin(uTime * 0.7);
    gl_FragColor = vec4(col.rgb, 1.0);
    #include <colorspace_fragment>
  }
`;

export function PortraitHead({ listening = false }: { listening?: boolean }) {
  const tex = useLoader(THREE.TextureLoader, portrait);
  tex.colorSpace = THREE.SRGBColorSpace;
  const group = useRef<THREE.Group>(null);
  // Контейнерді толық жабу (object-fit: cover), бет жоғарғы бөлікте қалады
  const viewport = useThree((st) => st.viewport);
  const cover = Math.max(viewport.width / 2.0, viewport.height / 2.25) * 1.04;
  const mouth = useRef(0);
  const blink = useRef({ value: 0, next: 2.5, start: -1 });

  const material = useMemo(
    () => new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, uMouth: { value: 0 }, uBlink: { value: 0 }, uTime: { value: 0 }, uTalk: { value: 0 } },
      vertexShader: vertex,
      fragmentShader: fragment,
    }),
    [tex],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    // Ерін: дыбыс деңгейін тегістеу
    const target = lipSync.speaking ? lipSync.value : 0;
    mouth.current += (target - mouth.current) * Math.min(1, dt * 18);
    material.uniforms.uMouth.value = mouth.current;
    material.uniforms.uTime.value = t;

    // Көздің табиғи жыпылықтауы
    const b = blink.current;
    if (b.start < 0 && t > b.next) b.start = t;
    if (b.start >= 0) {
      const p = (t - b.start) / 0.16;
      b.value = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
      if (p >= 1) { b.start = -1; b.value = 0; b.next = t + 2.2 + Math.random() * 3.5; }
    }
    material.uniforms.uBlink.value = b.value;

    // Бас қимылы: тыныс, ойлану, сөйлегенде ишара
    if (group.current) {
      const talk = mouth.current;
      group.current.rotation.y = Math.sin(t * 0.35) * 0.06 + Math.sin(t * 1.7) * talk * 0.025 + (listening ? 0.08 : 0);
      group.current.rotation.x = Math.sin(t * 0.5) * 0.015 + Math.sin(t * 2.3) * talk * 0.03 + (listening ? -0.04 : 0);
      group.current.rotation.z = Math.sin(t * 0.27) * 0.012 + (listening ? 0.03 : 0);

    }
  });

  return (
    <group ref={group} scale={cover} position={[0, -Math.max(0, (2.25 * cover - viewport.height) / 2) * 0.85, 0]}>
      <mesh material={material}>
        <planeGeometry args={[2.0, 2.25, 96, 96]} />
      </mesh>
    </group>
  );
}
