import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

export type CameraPreset = "pour" | "latte" | "orbit";

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  pour: [0.2, 1.55, 4.15],
  latte: [0.0, 3.25, 2.25],
  orbit: [2.65, 1.85, 3.35],
};

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera, pointer } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const [px, py, pz] = PRESET_POSITIONS[preset];
    targetVec.set(px + pointer.x * 0.35, py + pointer.y * 0.22, pz);
    camera.position.lerp(targetVec, Math.min(1, delta * 3.2));
    camera.lookAt(0, 0.15, 0);
  });

  return null;
}

function CoffeeBean({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.55}>
      <group position={position} rotation={rotation} scale={scale}>
        <mesh scale={[1, 0.72, 1.35]} castShadow>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial
            color="#2E1A11"
            roughness={0.38}
            metalness={0.08}
          />
        </mesh>
        {/* Center seam */}
        <mesh position={[0, 0.08, 0]} scale={[0.18, 0.18, 1.1]}>
          <boxGeometry args={[0.14, 0.08, 0.2]} />
          <meshStandardMaterial color="#140A06" roughness={0.7} />
        </mesh>
      </group>
    </Float>
  );
}

function EspressoCup() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.35) * 0.18;
  });

  const cupPoints = useMemo(() => {
    return [
      new THREE.Vector2(0.0, -0.58),
      new THREE.Vector2(0.56, -0.58),
      new THREE.Vector2(0.68, -0.42),
      new THREE.Vector2(0.86, 0.12),
      new THREE.Vector2(0.95, 0.62),
      new THREE.Vector2(0.91, 0.65),
      new THREE.Vector2(0.86, 0.58),
      new THREE.Vector2(0.75, 0.08),
      new THREE.Vector2(0.58, -0.44),
      new THREE.Vector2(0.0, -0.46),
    ];
  }, []);

  const saucerPoints = useMemo(() => {
    return [
      new THREE.Vector2(0.0, -0.68),
      new THREE.Vector2(0.72, -0.68),
      new THREE.Vector2(1.26, -0.61),
      new THREE.Vector2(1.42, -0.53),
      new THREE.Vector2(1.38, -0.5),
      new THREE.Vector2(1.18, -0.56),
      new THREE.Vector2(0.66, -0.61),
      new THREE.Vector2(0.0, -0.61),
    ];
  }, []);

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {/* Saucer */}
      <mesh castShadow receiveShadow>
        <latheGeometry args={[saucerPoints, 48]} />
        <meshStandardMaterial
          color="#1D1511"
          roughness={0.28}
          metalness={0.18}
        />
      </mesh>

      {/* Gold rim on saucer */}
      <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.38, 0.015, 16, 64]} />
        <meshStandardMaterial
          color="#DDA05E"
          roughness={0.22}
          metalness={0.85}
        />
      </mesh>

      {/* Cup Body */}
      <mesh castShadow receiveShadow>
        <latheGeometry args={[cupPoints, 48]} />
        <meshStandardMaterial
          color="#241914"
          roughness={0.24}
          metalness={0.14}
        />
      </mesh>

      {/* Caramel-gold cup rim */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.02, 16, 64]} />
        <meshStandardMaterial
          color="#DDA05E"
          roughness={0.2}
          metalness={0.88}
        />
      </mesh>

      {/* Cup Handle */}
      <mesh position={[0.96, 0.06, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.32, 0.065, 20, 40, Math.PI]} />
        <meshStandardMaterial
          color="#241914"
          roughness={0.25}
          metalness={0.16}
        />
      </mesh>

      {/* Espresso Crema Surface */}
      <mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.84, 48]} />
        <meshStandardMaterial
          color="#C98A4B"
          roughness={0.35}
          metalness={0.05}
        />
      </mesh>

      {/* Latte Art Foam Swirl */}
      <mesh position={[0, 0.446, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.34, 40]} />
        <meshStandardMaterial color="#F5EFEA" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.448, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.11, 32]} />
        <meshStandardMaterial color="#F5EFEA" roughness={0.5} />
      </mesh>

      {/* Floating Roasted Beans */}
      <CoffeeBean position={[-1.45, 0.55, 0.4]} rotation={[0.4, 0.6, 0.2]} />
      <CoffeeBean position={[1.55, 0.85, -0.35]} rotation={[-0.3, 1.1, 0.5]} scale={0.9} />
      <CoffeeBean position={[-1.15, -0.2, 0.95]} rotation={[0.8, 0.2, -0.4]} scale={0.85} />
      <CoffeeBean position={[1.25, -0.35, 0.85]} rotation={[0.2, -0.8, 0.6]} scale={0.95} />
      <CoffeeBean position={[0.25, 1.25, -0.8]} rotation={[0.6, 0.4, -0.2]} scale={0.8} />
    </group>
  );
}

export default function CoffeeStageCanvas({
  preset,
}: {
  preset: CameraPreset;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.2, 1.55, 4.15], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <CameraRig preset={preset} />

      {/* Warm Studio & Caramel Rim Lighting */}
      <ambientLight intensity={0.55} color="#F5EFEA" />
      <spotLight
        position={[4, 6, 4]}
        angle={0.45}
        penumbra={0.8}
        intensity={2.4}
        color="#FFE2C2"
        castShadow
      />
      <pointLight position={[-3.5, 2.5, -2.5]} intensity={3.2} color="#DDA05E" />
      <pointLight position={[2.5, -1.2, -2]} intensity={1.6} color="#C98A4B" />

      <EspressoCup />

      {/* Subtle warm aroma particles */}
      <Sparkles
        count={28}
        scale={[3.4, 2.4, 3.4]}
        position={[0, 1.1, 0]}
        size={1.8}
        speed={0.28}
        opacity={0.45}
        color="#DDA05E"
      />

      <ContactShadows
        position={[0, -0.62, 0]}
        opacity={0.55}
        scale={6}
        blur={2.4}
        far={2}
        color="#000000"
      />
    </Canvas>
  );
}
