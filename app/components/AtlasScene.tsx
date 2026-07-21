"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type ViewMode = "galaxy" | "earth" | "rooms";

const MODEL: Record<ViewMode, { src: string; scale: number; position: [number, number, number] }> = {
  galaxy: { src: "/assets/3d/gravity-well.glb", scale: 0.62, position: [0, -0.6, 0] },
  earth: { src: "/assets/3d/memory-terrain.glb", scale: 0.72, position: [0, -1.2, 0] },
  rooms: { src: "/assets/3d/mission-rooms.glb", scale: 0.68, position: [0, -1.05, 0] },
};

function Controls({ reducedMotion }: { reducedMotion: boolean }) {
  const { camera, gl } = useThree();
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.enableDamping = !reducedMotion;
    controls.dampingFactor = 0.055;
    controls.minDistance = 6;
    controls.maxDistance = 18;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = 1.8;
    controls.target.set(0, -0.35, 0);
    controls.update();
    const handle = () => controls.update();
    controls.addEventListener("change", handle);
    return () => {
      controls.removeEventListener("change", handle);
      controls.dispose();
    };
  }, [camera, gl, reducedMotion]);
  return null;
}

function Stars({ count }: { count: number }) {
  const points = useMemo(() => {
    const total = Math.min(900, Math.max(180, count * 4));
    const positions = new Float32Array(total * 3);
    for (let index = 0; index < total; index += 1) {
      const angle = index * 2.3999632297;
      const radius = 7 + ((index * 37) % 130) / 10;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = ((index * 53) % 120) / 10 - 6;
      positions[index * 3 + 2] = Math.sin(angle) * radius - 3;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [count]);
  useEffect(() => () => points.dispose(), [points]);
  return <points geometry={points}><pointsMaterial color="#e2c593" size={0.032} transparent opacity={0.7} sizeAttenuation /></points>;
}

function EvidenceMarkers({ count, activeIndex }: { count: number; activeIndex: number }) {
  const markers = useMemo(() => {
    const total = Math.min(72, Math.max(18, Math.ceil(count / 4)));
    return Array.from({ length: total }, (_, index) => {
      const angle = index * 2.3999632297;
      const radius = 2.8 + (index % 6) * 0.42;
      return [Math.cos(angle) * radius, -0.1 + (index % 7) * 0.17, Math.sin(angle) * radius] as [number, number, number];
    });
  }, [count]);
  return <group>{markers.map((position, index) => (
    <mesh key={index} position={position} scale={index === activeIndex % markers.length ? 1.8 : 1}>
      <sphereGeometry args={[0.055, 12, 12]} />
      <meshStandardMaterial color={index === activeIndex % markers.length ? "#f0c77d" : "#8b9676"} emissive={index === activeIndex % markers.length ? "#805b28" : "#071522"} emissiveIntensity={0.45} />
    </mesh>
  ))}</group>;
}

function Model({ view, reducedMotion }: { view: ViewMode; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const config = MODEL[view];
  const gltf = useLoader(GLTFLoader, config.src);
  const model = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    model.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
  }, [model]);

  useFrame((_, delta) => {
    if (group.current && !reducedMotion) group.current.rotation.y += delta * 0.045;
  });

  return <group ref={group} scale={config.scale} position={config.position} rotation={[0.08, -0.35, 0]}><primitive object={model} /></group>;
}

function Scene({ view, reducedMotion, entityCount, activeIndex }: { view: ViewMode; reducedMotion: boolean; entityCount: number; activeIndex: number }) {
  const background = view === "earth" ? "#b8ad98" : view === "rooms" ? "#8f826e" : "#071522";
  return <>
    <color attach="background" args={[background]} />
    <fog attach="fog" args={[background, 11, 32]} />
    <ambientLight intensity={view === "galaxy" ? 0.8 : 1.25} />
    <directionalLight position={[-5, 9, 7]} intensity={3.2} color="#ffe2b3" castShadow />
    <pointLight position={[5, 2, 4]} intensity={16} distance={18} color="#c9864e" />
    {view === "galaxy" && <Stars count={entityCount} />}
    <Suspense fallback={null}><Model view={view} reducedMotion={reducedMotion} /></Suspense>
    <EvidenceMarkers count={entityCount} activeIndex={activeIndex} />
    <Controls reducedMotion={reducedMotion} />
  </>;
}

export function AtlasScene({ view, reducedMotion, entityCount, activeIndex }: { view: ViewMode; reducedMotion: boolean; entityCount: number; activeIndex: number }) {
  return <Canvas
    shadows
    dpr={[1, 1.5]}
    camera={{ position: [0, 4.8, 11.5], fov: 42 }}
    gl={{ antialias: true, powerPreference: "high-performance" }}
  >
    <Scene view={view} reducedMotion={reducedMotion} entityCount={entityCount} activeIndex={activeIndex} />
  </Canvas>;
}
