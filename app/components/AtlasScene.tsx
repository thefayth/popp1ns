"use client";

/* eslint-disable react-hooks/immutability -- Three.js cameras and scenes are imperative render objects by design. */
/* eslint-disable react-hooks/refs -- Runtime callbacks are mirrored into refs for WebGL lifecycle events. */

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import {
  sphericalCameraPosition,
  stableStringHash,
  stableUnitInterval,
} from "./atlas-scene-math.mjs";

type ViewMode = "galaxy" | "earth" | "rooms";

export type AtlasVisualNode = {
  id: string;
  parentId?: string;
  counts?: Readonly<Record<string, number>>;
};

type ViewConfiguration = {
  src: string;
  fov: number;
  polar: number;
  azimuth: number;
  padding: number;
  angularVelocity: number;
  background: string;
};

type ModelFit = {
  view: ViewMode;
  center: THREE.Vector3;
  offset: THREE.Vector3;
  size: THREE.Vector3;
  radius: number;
  distance: number;
  near: number;
  far: number;
  groundY: number;
  cameraPosition: THREE.Vector3;
};

type MarkerRecord = {
  id: string;
  position: THREE.Vector3;
  height: number;
  ringWeight: number;
  luminosity: number;
};

type AtlasSceneProps = {
  view: ViewMode;
  reducedMotion: boolean;
  entityCount: number;
  activeIndex: number;
  nodes?: readonly AtlasVisualNode[];
  onReady?: () => void;
  onError?: () => void;
};

const VIEW_CONFIGURATION: Record<ViewMode, ViewConfiguration> = {
  galaxy: {
    src: "/assets/3d/gravity-well.glb",
    fov: 38,
    polar: 1.22,
    azimuth: 0.35,
    padding: 1.18,
    angularVelocity: 0.018,
    background: "#020812",
  },
  earth: {
    src: "/assets/3d/memory-terrain.glb",
    fov: 35,
    polar: 1.02,
    azimuth: 0.78,
    padding: 1.14,
    angularVelocity: 0.012,
    background: "#04111d",
  },
  rooms: {
    src: "/assets/3d/mission-rooms.glb",
    fov: 38,
    polar: 1.28,
    azimuth: 0,
    padding: 1.12,
    angularVelocity: 0,
    background: "#06101b",
  },
};

const MATERIAL_ACCENTS = new Map<string, { color: string; intensity: number }>([
  ["Faith Gold", { color: "#d2a85e", intensity: 0.32 }],
  ["Activation Light", { color: "#b9793f", intensity: 0.5 }],
  ["Threshold Gold", { color: "#d2a85e", intensity: 0.38 }],
]);

const ROOM_DOORS = [
  "Introduction_Chamber_Door",
  "Place_Room_Door",
  "Project_Workshop_Door",
  "Story_Room_Door",
] as const;

const GOLD = new THREE.Color("#efc77e");
const OLIVE = new THREE.Color("#738064");
const CREAM = new THREE.Color("#f3e8d2");
const ORIGIN = new THREE.Vector3();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function orientedModelFitDistance(
  model: THREE.Object3D,
  box: THREE.Box3,
  cameraDirection: THREE.Vector3,
  verticalFovDegrees: number,
  aspect: number,
  padding: number,
) {
  const forward = cameraDirection.clone().normalize().multiplyScalar(-1);
  const right = forward.clone().cross(WORLD_UP).normalize();
  const cameraUp = right.clone().cross(forward).normalize();
  const verticalTangent = Math.tan(THREE.MathUtils.degToRad(verticalFovDegrees) / 2);
  const horizontalTangent = verticalTangent * Math.max(aspect, 0.01);
  const targetOccupancy = 1 / (padding * 1.04);
  const center = box.getCenter(new THREE.Vector3());
  let distance = 0.01;
  let vertexCount = 0;
  const point = new THREE.Vector3();

  const includePoint = (candidate: THREE.Vector3) => {
    const depthOffset = candidate.dot(forward);
    distance = Math.max(
      distance,
      Math.abs(candidate.dot(right)) / (horizontalTangent * targetOccupancy) - depthOffset,
      Math.abs(candidate.dot(cameraUp)) / (verticalTangent * targetOccupancy) - depthOffset,
    );
  };

  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const position = object.geometry.getAttribute("position");
    if (!position) return;
    for (let index = 0; index < position.count; index += 1) {
      point.fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld).sub(center);
      includePoint(point);
      vertexCount += 1;
    }
  });

  if (vertexCount > 0) return distance;

  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        includePoint(new THREE.Vector3(x, y, z).sub(center));
      }
    }
  }

  return distance;
}

function numericCount(node: AtlasVisualNode, key: string) {
  const value = node.counts?.[key];
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

function materialsOf(mesh: THREE.Mesh) {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

function calculateModelFit(
  view: ViewMode,
  model: THREE.Object3D,
  aspect: number,
): ModelFit {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  if (box.isEmpty()) box.setFromCenterAndSize(ORIGIN, new THREE.Vector3(2, 2, 2));

  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.1);
  const config = VIEW_CONFIGURATION[view];
  const unitCameraPosition = new THREE.Vector3(
    ...sphericalCameraPosition(1, config.polar, config.azimuth),
  );
  const distance =
    orientedModelFitDistance(
      model,
      box,
      unitCameraPosition,
      config.fov,
      aspect,
      config.padding,
    ) * 0.88;
  const cameraPosition = unitCameraPosition.multiplyScalar(distance);

  return {
    view,
    center,
    offset: center.clone().multiplyScalar(-1),
    size,
    radius,
    distance,
    near: Math.max(0.01, distance - radius * 1.65),
    far: distance + radius * 8,
    groundY: box.min.y - center.y,
    cameraPosition,
  };
}

function prepareModel(source: THREE.Object3D) {
  const model = source.clone(true);
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = true;
    object.receiveShadow = true;
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => material.clone())
      : object.material.clone();

    for (const material of materialsOf(object)) {
      if (!(material instanceof THREE.MeshStandardMaterial)) continue;
      const accent = MATERIAL_ACCENTS.get(material.name);
      if (accent) {
        material.emissive.set(accent.color);
        material.emissiveIntensity = Math.max(material.emissiveIntensity, accent.intensity);
      }
      material.userData.popp1nsBaseEmissiveIntensity = material.emissiveIntensity;
      material.needsUpdate = true;
    }
  });
  model.updateMatrixWorld(true);
  return model;
}

function makeFallbackNodes(entityCount: number): AtlasVisualNode[] {
  const total = Math.min(96, Math.max(18, Math.ceil(entityCount * 0.72)));
  return Array.from({ length: total }, (_, index) => ({ id: `atlas-signal-${index}` }));
}

function markerPositionOnTerrain(
  node: AtlasVisualNode,
  box: THREE.Box3,
  terrainMeshes: THREE.Mesh[],
  radius: number,
) {
  const size = box.getSize(new THREE.Vector3());
  const familyKey = node.parentId ?? node.id;
  const clusterX = THREE.MathUtils.lerp(box.min.x, box.max.x, 0.18 + stableUnitInterval(familyKey, 1) * 0.64);
  const clusterZ = THREE.MathUtils.lerp(box.min.z, box.max.z, 0.18 + stableUnitInterval(familyKey, 2) * 0.64);
  const x = THREE.MathUtils.clamp(
    clusterX + (stableUnitInterval(node.id, 3) - 0.5) * size.x * 0.2,
    box.min.x + size.x * 0.08,
    box.max.x - size.x * 0.08,
  );
  const z = THREE.MathUtils.clamp(
    clusterZ + (stableUnitInterval(node.id, 4) - 0.5) * size.z * 0.2,
    box.min.z + size.z * 0.08,
    box.max.z - size.z * 0.08,
  );
  const raycaster = new THREE.Raycaster(
    new THREE.Vector3(x, box.max.y + radius * 2),
    new THREE.Vector3(0, -1, 0),
    0,
    radius * 6 + size.y,
  );
  const hit = raycaster.intersectObjects(terrainMeshes, false)[0];
  return hit?.point ?? new THREE.Vector3(x, box.max.y, z);
}

function buildMarkerRecords(
  view: ViewMode,
  model: THREE.Object3D,
  fit: ModelFit,
  nodes: readonly AtlasVisualNode[],
): MarkerRecord[] {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const terrainMeshes: THREE.Mesh[] = [];
  model.traverse((object) => {
    if (object instanceof THREE.Mesh && object.name.startsWith("Terrain_Layer_")) {
      terrainMeshes.push(object);
    }
  });

  return nodes.slice(0, 160).map((node, index) => {
    let position: THREE.Vector3;
    if (view === "earth" && terrainMeshes.length > 0) {
      position = markerPositionOnTerrain(node, box, terrainMeshes, fit.radius);
    } else {
      const angle = index * 2.3999632297 + stableUnitInterval(node.id, 7) * 0.8;
      const distance = fit.radius * (0.3 + stableUnitInterval(node.parentId ?? node.id, 8) * 0.48);
      position = fit.center.clone().add(
        new THREE.Vector3(
          Math.cos(angle) * distance,
          fit.size.y * (view === "rooms" ? 0.1 : -0.02 + stableUnitInterval(node.id, 9) * 0.24),
          Math.sin(angle) * distance,
        ),
      );
    }

    position.y += fit.radius * 0.018;
    const sourceSignals = numericCount(node, "sourceSignals");
    const taskActivity = numericCount(node, "taskActivity");
    const trackedItems = numericCount(node, "trackedItems");
    return {
      id: node.id,
      position,
      height: 0.8 + Math.log2(1 + sourceSignals) * 0.24,
      ringWeight: 1 + Math.log2(1 + trackedItems) * 0.2,
      luminosity: Math.min(1, 0.22 + Math.log2(1 + taskActivity) * 0.16),
    };
  });
}

function findObjectCenter(model: THREE.Object3D, name: string) {
  const object = model.getObjectByName(name);
  if (!object) return null;
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object);
  return box.isEmpty() ? null : box.getCenter(new THREE.Vector3());
}

function Stars({ count, radius }: { count: number; radius: number }) {
  const geometry = useMemo(() => {
    const total = Math.min(900, Math.max(180, count * 4));
    const positions = new Float32Array(total * 3);
    for (let index = 0; index < total; index += 1) {
      const angle = index * 2.3999632297;
      const distance = radius * (2.4 + ((index * 37) % 130) / 55);
      positions[index * 3] = Math.cos(angle) * distance;
      positions[index * 3 + 1] = radius * (((index * 53) % 120) / 60 - 1);
      positions[index * 3 + 2] = Math.sin(angle) * distance - radius;
    }
    const points = new THREE.BufferGeometry();
    points.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return points;
  }, [count, radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#e6c68e"
        size={Math.max(0.02, radius * 0.014)}
        transparent
        opacity={0.72}
        sizeAttenuation
        toneMapped={false}
      />
    </points>
  );
}

function ActiveHalo({
  marker,
  radius,
  reducedMotion,
}: {
  marker: MarkerRecord | undefined;
  radius: number;
  reducedMotion: boolean;
}) {
  const halo = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!halo.current || reducedMotion) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 2.2) * 0.11;
    halo.current.scale.setScalar(pulse);
  });
  if (!marker) return null;
  return (
    <mesh ref={halo} position={marker.position} renderOrder={5}>
      <sphereGeometry args={[Math.max(radius * 0.035, 0.025), 16, 16]} />
      <meshBasicMaterial
        color="#f2c77b"
        transparent
        opacity={0.28}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function EvidenceMarkers({
  records,
  activeIndex,
  radius,
  reducedMotion,
}: {
  records: MarkerRecord[];
  activeIndex: number;
  radius: number;
  reducedMotion: boolean;
}) {
  const markers = useRef<THREE.InstancedMesh>(null);
  const rings = useRef<THREE.InstancedMesh>(null);
  const active = records.length > 0 ? ((activeIndex % records.length) + records.length) % records.length : -1;
  const baseSize = Math.max(radius * 0.012, 0.012);

  useLayoutEffect(() => {
    if (!markers.current || !rings.current) return;
    const helper = new THREE.Object3D();
    const color = new THREE.Color();
    records.forEach((record, index) => {
      helper.position.copy(record.position);
      helper.rotation.set(0, 0, 0);
      helper.scale.set(1, record.height, 1);
      helper.updateMatrix();
      markers.current?.setMatrixAt(index, helper.matrix);

      if (index === active) color.copy(GOLD);
      else color.copy(OLIVE).lerp(CREAM, record.luminosity);
      markers.current?.setColorAt(index, color);

      helper.rotation.set(Math.PI / 2, 0, 0);
      helper.scale.setScalar(record.ringWeight * (index === active ? 1.26 : 1));
      helper.updateMatrix();
      rings.current?.setMatrixAt(index, helper.matrix);
      rings.current?.setColorAt(index, index === active ? GOLD : color);
    });
    markers.current.instanceMatrix.needsUpdate = true;
    rings.current.instanceMatrix.needsUpdate = true;
    if (markers.current.instanceColor) markers.current.instanceColor.needsUpdate = true;
    if (rings.current.instanceColor) rings.current.instanceColor.needsUpdate = true;
  }, [active, records]);

  if (records.length === 0) return null;
  return (
    <group>
      <instancedMesh ref={markers} args={[undefined, undefined, records.length]}>
        <sphereGeometry args={[baseSize, 10, 10]} />
        <meshStandardMaterial
          color="#ffffff"
          vertexColors
          emissive="#3c260f"
          emissiveIntensity={0.38}
          roughness={0.38}
          metalness={0.16}
        />
      </instancedMesh>
      <instancedMesh ref={rings} args={[undefined, undefined, records.length]} renderOrder={4}>
        <torusGeometry args={[baseSize * 1.8, baseSize * 0.11, 6, 20]} />
        <meshBasicMaterial
          color="#ffffff"
          vertexColors
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      <ActiveHalo
        marker={active >= 0 ? records[active] : undefined}
        radius={radius}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function Model({
  view,
  reducedMotion,
  entityCount,
  activeIndex,
  nodes,
  onFit,
}: {
  view: ViewMode;
  reducedMotion: boolean;
  entityCount: number;
  activeIndex: number;
  nodes?: readonly AtlasVisualNode[];
  onFit: (fit: ModelFit) => void;
}) {
  const rotatingGroup = useRef<THREE.Group>(null);
  const { size } = useThree();
  const configuration = VIEW_CONFIGURATION[view];
  const gltf = useLoader(GLTFLoader, configuration.src);
  const model = useMemo(() => prepareModel(gltf.scene), [gltf.scene]);
  const aspect = size.height > 0 ? size.width / size.height : 1;
  const fit = useMemo(() => calculateModelFit(view, model, aspect), [aspect, model, view]);
  const visualNodes = useMemo(
    () => (nodes?.length ? [...nodes] : makeFallbackNodes(entityCount)),
    [entityCount, nodes],
  );
  const records = useMemo(
    () => buildMarkerRecords(view, model, fit, visualNodes),
    [fit, model, view, visualNodes],
  );
  const activeNode = visualNodes.length
    ? visualNodes[((activeIndex % visualNodes.length) + visualNodes.length) % visualNodes.length]
    : undefined;
  const isPrinceOfPricing = activeNode?.id === "project-prince-of-pricing";
  const doorPosition = useMemo(() => {
    if (view !== "rooms" || !activeNode) return null;
    const doorName = ROOM_DOORS[stableStringHash(activeNode.id) % ROOM_DOORS.length];
    return findObjectCenter(model, doorName);
  }, [activeNode, model, view]);
  const routePosition = useMemo(
    () => (view === "earth" && isPrinceOfPricing ? findObjectCenter(model, "Approved_Evidence_Route") : null),
    [isPrinceOfPricing, model, view],
  );

  useEffect(() => {
    onFit(fit);
  }, [fit, onFit]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const isEvidenceRoute = object.name === "Approved_Evidence_Route" || object.name.startsWith("Evidence_Node_");
      for (const material of materialsOf(object)) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        const baseline = Number(material.userData.popp1nsBaseEmissiveIntensity ?? material.emissiveIntensity);
        material.emissiveIntensity = isEvidenceRoute && isPrinceOfPricing ? Math.max(0.88, baseline) : baseline;
      }
    });
  }, [isPrinceOfPricing, model]);

  useEffect(
    () => () => {
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        for (const material of materialsOf(object)) material.dispose();
      });
    },
    [model],
  );

  useFrame((_, delta) => {
    if (!rotatingGroup.current || reducedMotion || configuration.angularVelocity === 0) return;
    rotatingGroup.current.rotation.y = THREE.MathUtils.euclideanModulo(
      rotatingGroup.current.rotation.y + delta * configuration.angularVelocity,
      Math.PI * 2,
    );
  });

  return (
    <group ref={rotatingGroup}>
      <group position={fit.offset}>
        <primitive object={model} />
        <EvidenceMarkers
          records={records}
          activeIndex={activeIndex}
          radius={fit.radius}
          reducedMotion={reducedMotion}
        />
        {doorPosition && (
          <pointLight position={doorPosition} color="#d9a65d" intensity={8} distance={fit.radius * 1.2} decay={2} />
        )}
        {routePosition && (
          <pointLight position={routePosition} color="#efbf70" intensity={10} distance={fit.radius * 1.35} decay={2} />
        )}
      </group>
    </group>
  );
}

function CameraRig({ fit, reducedMotion }: { fit: ModelFit; reducedMotion: boolean }) {
  const { camera, invalidate } = useThree();
  const initialized = useRef(false);
  const transitioning = useRef(false);
  const desiredPosition = useRef(fit.cameraPosition.clone());

  useEffect(() => {
    desiredPosition.current.copy(fit.cameraPosition);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = VIEW_CONFIGURATION[fit.view].fov;
      camera.near = fit.near;
      camera.far = fit.far;
      camera.updateProjectionMatrix();
    }
    if (!initialized.current || reducedMotion) {
      camera.position.copy(fit.cameraPosition);
      camera.lookAt(ORIGIN);
      initialized.current = true;
      transitioning.current = false;
    } else {
      transitioning.current = true;
    }
    invalidate();
  }, [camera, fit, invalidate, reducedMotion]);

  useFrame((_, delta) => {
    if (!transitioning.current) return;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosition.current.x, 4.4, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosition.current.y, 4.4, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosition.current.z, 4.4, delta);
    camera.lookAt(ORIGIN);
    if (camera.position.distanceToSquared(desiredPosition.current) < Math.max(1e-8, fit.radius * fit.radius * 1e-6)) {
      camera.position.copy(desiredPosition.current);
      camera.lookAt(ORIGIN);
      transitioning.current = false;
    }
  });
  return null;
}

function Controls({ fit, reducedMotion }: { fit: ModelFit; reducedMotion: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const controls = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const instance = new OrbitControls(camera, gl.domElement);
    controls.current = instance;
    instance.enablePan = false;
    instance.enableDamping = !reducedMotion;
    instance.dampingFactor = 0.065;
    instance.minDistance = fit.distance * 0.72;
    instance.maxDistance = fit.distance * 2.15;
    instance.minPolarAngle = 0.28;
    instance.maxPolarAngle = Math.PI * 0.84;
    instance.target.set(0, 0, 0);
    const handleChange = () => invalidate();
    instance.addEventListener("change", handleChange);
    instance.update();
    return () => {
      instance.removeEventListener("change", handleChange);
      instance.dispose();
      controls.current = null;
    };
  }, [camera, fit.distance, gl, invalidate, reducedMotion]);

  useFrame(() => controls.current?.update());
  return null;
}

function EnvironmentLighting() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const previousEnvironment = scene.environment;
    const generator = new THREE.PMREMGenerator(gl);
    generator.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.72;
    return () => {
      if (scene.environment === target.texture) scene.environment = previousEnvironment;
      target.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Atmosphere({ fit, view }: { fit: ModelFit; view: ViewMode }) {
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 32, 18), []);
  const material = useMemo(() => {
    const bottom = view === "rooms" ? "#02070e" : "#01060c";
    const top = view === "earth" ? "#0a2635" : view === "rooms" ? "#142331" : "#091b2d";
    const shader = new THREE.ShaderMaterial({
      uniforms: {
        bottomColor: { value: new THREE.Color(bottom) },
        topColor: { value: new THREE.Color(top) },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 bottomColor;
        uniform vec3 topColor;
        varying vec3 vWorldPosition;
        void main() {
          float horizon = smoothstep(-0.55, 0.82, normalize(vWorldPosition - cameraPosition).y);
          gl_FragColor = vec4(mix(bottomColor, topColor, horizon), 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      toneMapped: false,
    });
    return shader;
  }, [view]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return (
    <mesh
      geometry={geometry}
      material={material}
      scale={Math.max(100, fit.distance + fit.radius * 14)}
      frustumCulled={false}
      renderOrder={-100}
    />
  );
}

function Lighting({ fit }: { fit: ModelFit }) {
  const shadowExtent = fit.radius * 1.45;
  return (
    <>
      <hemisphereLight args={["#7897aa", "#02060b", 0.82]} />
      <directionalLight
        position={[-fit.radius * 2.2, fit.radius * 3.1, fit.radius * 2.25]}
        intensity={3.1}
        color="#ffe1b1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={Math.max(0.01, fit.radius * 0.08)}
        shadow-camera-far={fit.radius * 8}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-bias={-0.00012}
      />
      <directionalLight
        position={[fit.radius * 2.4, fit.radius * 1.4, -fit.radius * 2.2]}
        intensity={1.35}
        color="#b7793f"
      />
      <mesh position={[0, fit.groundY - fit.radius * 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[Math.max(fit.size.x, fit.size.z) * 2.5, Math.max(fit.size.x, fit.size.z) * 2.5]} />
        <shadowMaterial color="#01050a" transparent opacity={0.36} depthWrite={false} />
      </mesh>
    </>
  );
}

function RendererLifecycle({
  reducedMotion,
  onError,
  onRestored,
}: {
  reducedMotion: boolean;
  onError?: () => void;
  onRestored: () => void;
}) {
  const { gl, invalidate, setFrameloop } = useThree();
  const onErrorRef = useRef(onError);
  const intersecting = useRef(true);
  onErrorRef.current = onError;

  useEffect(() => {
    const canvas = gl.domElement;
    const applyFrameLoop = () => {
      const visible = document.visibilityState !== "hidden" && intersecting.current;
      setFrameloop(visible ? (reducedMotion ? "demand" : "always") : "never");
      if (visible) invalidate();
    };
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setFrameloop("never");
      onErrorRef.current?.();
    };
    const handleContextRestored = () => {
      applyFrameLoop();
      onRestored();
      invalidate();
    };
    const observer = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            intersecting.current = entry?.isIntersecting ?? true;
            applyFrameLoop();
          },
          { rootMargin: "160px", threshold: 0.01 },
        );

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    document.addEventListener("visibilitychange", applyFrameLoop);
    observer?.observe(canvas);
    applyFrameLoop();
    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      document.removeEventListener("visibilitychange", applyFrameLoop);
      observer?.disconnect();
    };
  }, [gl, invalidate, onRestored, reducedMotion, setFrameloop]);
  return null;
}

function ReadyReporter({ readyKey, onReady }: { readyKey: string; onReady?: () => void }) {
  const { gl, invalidate } = useThree();
  const callbackRef = useRef(onReady);
  const reported = useRef("");
  const pendingFrame = useRef<number | null>(null);
  callbackRef.current = onReady;

  useEffect(() => {
    if (reported.current === readyKey) return;
    invalidate();
  }, [invalidate, readyKey]);

  useFrame(() => {
    if (reported.current === readyKey || pendingFrame.current !== null || gl.getContext().isContextLost()) return;
    pendingFrame.current = window.requestAnimationFrame(() => {
      pendingFrame.current = null;
      if (gl.getContext().isContextLost()) return;
      reported.current = readyKey;
      callbackRef.current?.();
    });
  });

  useEffect(
    () => () => {
      if (pendingFrame.current !== null) window.cancelAnimationFrame(pendingFrame.current);
    },
    [],
  );
  return null;
}

type BoundaryProps = {
  children: ReactNode;
  onError?: () => void;
};

class SceneErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Scene({
  view,
  reducedMotion,
  entityCount,
  activeIndex,
  nodes,
  onReady,
  onError,
}: AtlasSceneProps) {
  const [fit, setFit] = useState<ModelFit | null>(null);
  const [contextGeneration, setContextGeneration] = useState(0);
  const activeFit = fit?.view === view ? fit : null;
  const handleFit = useCallback((nextFit: ModelFit) => setFit(nextFit), []);
  const handleRestored = useCallback(() => setContextGeneration((generation) => generation + 1), []);
  const configuration = VIEW_CONFIGURATION[view];

  return (
    <>
      <color attach="background" args={[configuration.background]} />
      {view === "galaxy" && <fog attach="fog" args={[configuration.background, 18, 58]} />}
      <EnvironmentLighting />
      <RendererLifecycle reducedMotion={reducedMotion} onError={onError} onRestored={handleRestored} />
      <SceneErrorBoundary onError={onError}>
        <Suspense fallback={null}>
          <Model
            key={view}
            view={view}
            reducedMotion={reducedMotion}
            entityCount={entityCount}
            activeIndex={activeIndex}
            nodes={nodes}
            onFit={handleFit}
          />
        </Suspense>
      </SceneErrorBoundary>
      {activeFit && (
        <>
          <Atmosphere fit={activeFit} view={view} />
          <Lighting fit={activeFit} />
          {view === "galaxy" && <Stars count={entityCount} radius={activeFit.radius} />}
          <CameraRig fit={activeFit} reducedMotion={reducedMotion} />
          <Controls fit={activeFit} reducedMotion={reducedMotion} />
          <ReadyReporter readyKey={`${view}:${contextGeneration}`} onReady={onReady} />
        </>
      )}
    </>
  );
}

export function AtlasScene(props: AtlasSceneProps) {
  const { view, onError } = props;
  return (
    <SceneErrorBoundary key={view} onError={onError}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.4, 9], fov: VIEW_CONFIGURATION[view].fov, near: 0.01, far: 1000 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
        }}
      >
        <Scene {...props} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
