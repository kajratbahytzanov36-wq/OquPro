"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const BASE_COLORS: Record<string, string> = { A: "#20C997", T: "#F5B940", G: "#8B7CFF", C: "#35C6E8" };
const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

function Helix({ sequence, speed = 0.25 }: { sequence: string; speed?: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (group.current) group.current.rotation.y += dt * speed;
  });
  const items = useMemo(() => {
    const seq = (sequence || "ATGCGTACGTTAGCCATGCA").toUpperCase().replace(/[^ATGC]/g, "").slice(0, 30) || "ATGC";
    const n = seq.length;
    const r = 1.1;
    return seq.split("").map((b, i) => {
      const a = i * 0.55;
      const y = (i - n / 2) * 0.34;
      const p1 = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * r, y, Math.sin(a + Math.PI) * r);
      const mid1 = p1.clone().lerp(p2, 0.25);
      const mid2 = p1.clone().lerp(p2, 0.75);
      const dir = p2.clone().sub(p1);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      return { b, c: COMP[b], p1, p2, mid1, mid2, q, len: dir.length() / 2 };
    });
  }, [sequence]);
  return (
    <group ref={group}>
      {items.map((it, i) => (
        <group key={i}>
          <mesh position={it.p1}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#E2E8F0" emissive="#35C6E8" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={it.p2}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#CBD5E1" emissive="#8B7CFF" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={it.mid1} quaternion={it.q}>
            <cylinderGeometry args={[0.055, 0.055, it.len, 8]} />
            <meshStandardMaterial color={BASE_COLORS[it.b]} emissive={BASE_COLORS[it.b]} emissiveIntensity={0.55} />
          </mesh>
          <mesh position={it.mid2} quaternion={it.q}>
            <cylinderGeometry args={[0.055, 0.055, it.len, 8]} />
            <meshStandardMaterial color={BASE_COLORS[it.c]} emissive={BASE_COLORS[it.c]} emissiveIntensity={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Particles() {
  const pos = useMemo(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return arr;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#35C6E8" transparent opacity={0.7} />
    </points>
  );
}

export default function DnaHelix3D({ sequence = "", interactive = false, speed = 0.25 }: { sequence?: string; interactive?: boolean; speed?: number }) {
  return (
    <Canvas camera={{ position: [0, 0, 7.5], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#35C6E8" />
      <pointLight position={[-5, -3, 2]} intensity={30} color="#20C997" />
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <group rotation={[0, 0, 0.35]}>
          <Helix sequence={sequence} speed={speed} />
        </group>
      </Float>
      <Particles />
      {interactive && <OrbitControls enablePan={false} minDistance={4} maxDistance={12} />}
    </Canvas>
  );
}
