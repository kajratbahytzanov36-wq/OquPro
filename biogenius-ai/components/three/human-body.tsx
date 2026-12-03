"use client";
// Стильдендірілген адам денесі: қарапайым геометриядан құрастырылған,
// мүшелерді басуға болады. Нақты медициналық модель емес — оқу сызбасы.
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useState, type ReactNode } from "react";

export type OrganId = "skeleton" | "muscles" | "brain" | "heart" | "lungs" | "digestive" | "nervous" | "circulatory" | "urinary" | "reproductive";

interface Props {
  selected: OrganId | null;
  onSelect: (id: OrganId) => void;
  xray: boolean;
}
interface BodyProps extends Props {
  onHover: (label: string | null) => void;
}

function Hit({ id, selected, onSelect, onHover, color, children, label }: { id: OrganId; selected: OrganId | null; onSelect: (id: OrganId) => void; onHover: (label: string | null) => void; color: string; children: (mat: ReactNode) => ReactNode; label?: string }) {
  const [hover, setHover] = useState(false);
  const active = selected === id;
  const dim = selected !== null && !active;
  const mat = (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={active ? 0.9 : hover ? 0.55 : 0.18}
      transparent
      opacity={dim ? 0.25 : 0.95}
      roughness={0.45}
    />
  );
  return (
    <group
      onClick={(e) => { e.stopPropagation(); onSelect(id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); onHover(label ?? null); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); onHover(null); document.body.style.cursor = "auto"; }}
    >
      {children(mat)}
    </group>
  );
}

function Body({ selected, onSelect, xray, onHover }: BodyProps) {
  const skin = <meshStandardMaterial color="#7dd3fc" transparent opacity={xray ? 0.08 : 0.22} roughness={0.2} metalness={0.1} />;
  const h = { selected, onSelect, onHover };
  return (
    <group position={[0, -0.2, 0]}>
      {/* тері қабығы */}
      <mesh position={[0, 2.55, 0]}>{<sphereGeometry args={[0.42, 32, 32]} />}{skin}</mesh>
      <mesh position={[0, 1.1, 0]}>{<capsuleGeometry args={[0.62, 1.4, 8, 24]} />}{skin}</mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.95, 1.2, 0]} rotation={[0, 0, s * 0.12]}>{<capsuleGeometry args={[0.15, 1.3, 6, 16]} />}{skin}</mesh>
          <mesh position={[s * 0.3, -0.85, 0]}>{<capsuleGeometry args={[0.2, 1.55, 6, 16]} />}{skin}</mesh>
        </group>
      ))}

      <Hit id="brain" color="#F9A8D4" label="Ми" {...h}>
        {(m) => <mesh position={[0, 2.62, 0]} scale={[1, 0.8, 1.05]}><sphereGeometry args={[0.3, 32, 32]} />{m}</mesh>}
      </Hit>
      <Hit id="nervous" color="#FDE047" label="Жұлын / жүйкелер" {...h}>
        {(m) => (
          <group>
            <mesh position={[0, 1.2, -0.35]}><cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />{m}</mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.6, 1.5, -0.2]} rotation={[0, 0, s * 1.1]}><cylinderGeometry args={[0.015, 0.015, 1.1, 6]} />{m}</mesh>)}
          </group>
        )}
      </Hit>
      <Hit id="lungs" color="#FDA4AF" label="Өкпе" {...h}>
        {(m) => (
          <group>
            <mesh position={[-0.27, 1.6, 0.05]} scale={[0.8, 1.3, 0.8]}><sphereGeometry args={[0.26, 24, 24]} />{m}</mesh>
            <mesh position={[0.27, 1.6, 0.05]} scale={[0.75, 1.25, 0.8]}><sphereGeometry args={[0.26, 24, 24]} />{m}</mesh>
          </group>
        )}
      </Hit>
      <Hit id="heart" color="#EF4444" label="Жүрек" {...h}>
        {(m) => <mesh position={[0.1, 1.45, 0.25]} rotation={[0, 0, -0.4]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.15, 24, 24]} />{m}</mesh>}
      </Hit>
      <Hit id="circulatory" color="#60A5FA" label="Тамырлар" {...h}>
        {(m) => (
          <group>
            <mesh position={[0.05, 1.1, 0.12]}><cylinderGeometry args={[0.035, 0.035, 1.9, 8]} />{m}</mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[s * 0.3, -0.85, 0.12]}><cylinderGeometry args={[0.025, 0.025, 1.6, 8]} />{m}</mesh>
                <mesh position={[s * 0.95, 1.2, 0.1]} rotation={[0, 0, s * 0.12]}><cylinderGeometry args={[0.02, 0.02, 1.3, 8]} />{m}</mesh>
              </group>
            ))}
          </group>
        )}
      </Hit>
      <Hit id="digestive" color="#FBBF24" label="Ас қорыту" {...h}>
        {(m) => (
          <group>
            <mesh position={[0.18, 1.0, 0.25]} rotation={[0, 0, 0.6]} scale={[1.3, 0.8, 0.8]}><sphereGeometry args={[0.18, 24, 24]} />{m}</mesh>
            <mesh position={[-0.2, 1.08, 0.18]} scale={[1.5, 0.7, 0.9]}><sphereGeometry args={[0.18, 24, 24]} />{m}</mesh>
            <mesh position={[0, 0.55, 0.22]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.25, 0.07, 12, 32]} />{m}</mesh>
          </group>
        )}
      </Hit>
      <Hit id="urinary" color="#A78BFA" label="Бүйректер" {...h}>
        {(m) => (
          <group>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.25, 0.8, -0.2]} scale={[0.7, 1.1, 0.6]}><sphereGeometry args={[0.13, 20, 20]} />{m}</mesh>)}
            <mesh position={[0, 0.2, 0.15]}><sphereGeometry args={[0.11, 20, 20]} />{m}</mesh>
          </group>
        )}
      </Hit>
      <Hit id="reproductive" color="#F0ABFC" label="Көбею жүйесі" {...h}>
        {(m) => <mesh position={[0, 0.02, 0.1]} scale={[1.4, 0.5, 0.7]}><sphereGeometry args={[0.12, 20, 20]} />{m}</mesh>}
      </Hit>
      <Hit id="skeleton" color="#E2E8F0" label="Қаңқа" {...h}>
        {(m) => (
          <group>
            {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 1.85 - i * 0.12, 0.0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.48 - i * 0.02, 0.02, 6, 24, Math.PI]} />{m}</mesh>)}
            <mesh position={[0, 0.25, -0.05]} scale={[1.4, 0.5, 0.8]}><torusGeometry args={[0.28, 0.05, 8, 24]} />{m}</mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.3, -0.85, -0.02]}><cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />{m}</mesh>)}
          </group>
        )}
      </Hit>
      <Hit id="muscles" color="#F87171" label="Бұлшықеттер" {...h}>
        {(m) => (
          <group>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh position={[s * 0.98, 1.45, 0.05]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.13, 16, 16]} />{m}</mesh>
                <mesh position={[s * 0.3, -0.55, 0.08]} scale={[1, 2.2, 1]}><sphereGeometry args={[0.17, 16, 16]} />{m}</mesh>
              </group>
            ))}
          </group>
        )}
      </Hit>
    </group>
  );
}

export default function HumanBody3D(props: Props) {
  // Белгі HTML-де, Canvas-тан тыс: drei <Html> бетті ауыстырғанда DOM қатесін береді
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <div className="relative h-full w-full">
    {hovered && <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-black/80 px-2 py-1 text-xs text-white">{hovered}</span>}
    <Canvas camera={{ position: [0, 1, 6.2], fov: 42 }} dpr={[1, 2]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <pointLight position={[-4, 2, 3]} intensity={25} color="#35C6E8" />
      <Body {...props} onHover={setHovered} />
      <OrbitControls enablePan={false} minDistance={3.5} maxDistance={9} target={[0, 0.9, 0]} />
    </Canvas>
    </div>
  );
}
