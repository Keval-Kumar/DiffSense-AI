import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function DocumentPanel({ position, rotation, accentColor, lineColors }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = position[1] + Math.sin(t * 1.4 + position[0]) * 0.12;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <RoundedBox args={[1.65, 2.2, 0.08]} radius={0.1} smoothness={4}>
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.45}
          roughness={0.25}
          emissive={accentColor}
          emissiveIntensity={0.14}
        />
      </RoundedBox>
      {/* Glowing border frame */}
      <mesh position={[0, 0, -0.045]}>
        <planeGeometry args={[1.72, 2.27]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      {/* Simulated diff lines */}
      {lineColors.map((col, idx) => (
        <mesh key={idx} position={[-0.1, 0.7 - idx * 0.27, 0.05]}>
          <boxGeometry args={[idx % 2 === 0 ? 1.15 : 0.85, 0.1, 0.02]} />
          <meshStandardMaterial
            color={col}
            emissive={col}
            emissiveIntensity={col === '#475569' ? 0.1 : 0.65}
          />
        </mesh>
      ))}
    </group>
  );
}

function ComparisonCore() {
  const coreRef = useRef();
  const ringRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.55;
      coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.35;
      ringRef.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.5) * 0.1;
    }
  });

  return (
    <group position={[0, 0, 0.25]}>
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.5}>
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshPhysicalMaterial
            color="#8b5cf6"
            emissive="#06b6d4"
            emissiveIntensity={0.45}
            metalness={0.25}
            roughness={0.15}
            transmission={0.6}
            thickness={0.5}
            transparent
            opacity={0.92}
          />
        </mesh>
      </Float>

      <mesh ref={ringRef}>
        <torusGeometry args={[1.05, 0.022, 16, 80]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

function Scene() {
  const leftLines = useMemo(
    () => ['#475569', '#ef4444', '#ef4444', '#475569', '#f59e0b', '#475569'],
    []
  );
  const rightLines = useMemo(
    () => ['#475569', '#10b981', '#10b981', '#475569', '#10b981', '#475569'],
    []
  );

  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[4, 4, 5]} intensity={2.2} color="#8b5cf6" />
      <pointLight position={[-4, -3, 4]} intensity={1.8} color="#06b6d4" />

      <DocumentPanel
        position={[-1.45, 0.05, -0.25]}
        rotation={[0.08, 0.36, -0.04]}
        accentColor="#ef4444"
        lineColors={leftLines}
      />
      <ComparisonCore />
      <DocumentPanel
        position={[1.45, -0.05, -0.25]}
        rotation={[0.08, -0.36, 0.04]}
        accentColor="#10b981"
        lineColors={rightLines}
      />

      <Sparkles count={45} scale={6} size={2} speed={0.4} color="#38bdf8" opacity={0.55} />
    </>
  );
}

export default function Hero3D() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return (
      <div className="w-full h-[360px] sm:h-[420px] rounded-3xl glass-card flex items-center justify-center p-8">
        <div className="grid grid-cols-2 gap-6 w-full max-w-md">
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-2">
            <div className="h-2.5 w-20 rounded bg-slate-500/40" />
            <div className="h-2.5 w-full rounded bg-rose-500/60" />
            <div className="h-2.5 w-3/4 rounded bg-slate-500/40" />
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
            <div className="h-2.5 w-20 rounded bg-slate-500/40" />
            <div className="h-2.5 w-full rounded bg-emerald-500/60" />
            <div className="h-2.5 w-3/4 rounded bg-slate-500/40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] rounded-3xl overflow-hidden glass-card border border-violet-500/20">
      <div className="absolute inset-0 bg-radial pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.18),transparent_70%)]" />
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene />
      </Canvas>
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-slate-400 pointer-events-none">
        <span className="px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300">
          Original Version
        </span>
        <span className="px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-500/30 text-violet-200">
          DiffSense Engine
        </span>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
          Updated Version
        </span>
      </div>
    </div>
  );
}
