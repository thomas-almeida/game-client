import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { useRef, useState, useMemo } from "react";
import * as THREE from "three";

/**
 * Geometria de um D20 (Icosaedro)
 */
function D20Mesh({ variant = "purple" }) {
  const meshRef = useRef();
  const [rolling, setRolling] = useState(false);
  const velocity = useRef(new THREE.Vector3());

  const variantColors = useMemo(() => {
    switch (variant) {
      case "green":
        return { top: new THREE.Color("#064e3b"), bottom: new THREE.Color("#22c55e"), emissive: new THREE.Color("#22c55e") };
      case "red":
        return { top: new THREE.Color("#7f1d1d"), bottom: new THREE.Color("#ef4444"), emissive: new THREE.Color("#ef4444") };
      default:
        return { top: new THREE.Color("#4c1d95"), bottom: new THREE.Color("#6366f1"), emissive: new THREE.Color("#8b5cf6") };
    }
  }, [variant]);

  const geom = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const pos = g.attributes.position;
    let minY = Infinity, maxY = -Infinity;
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i);
      if (tmp.y < minY) minY = tmp.y;
      if (tmp.y > maxY) maxY = tmp.y;
    }
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i);
      const t = (tmp.y - minY) / (maxY - minY);
      c.copy(variantColors.top).lerp(variantColors.bottom, t);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, [variantColors]);

  const faceLabels = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 0).toNonIndexed();
    const pos = g.attributes.position.array;
    const labels = [];
    const from = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < pos.length; i += 9) {
      const a = new THREE.Vector3(pos[i], pos[i + 1], pos[i + 2]);
      const b = new THREE.Vector3(pos[i + 3], pos[i + 4], pos[i + 5]);
      const c = new THREE.Vector3(pos[i + 6], pos[i + 7], pos[i + 8]);
      const center = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3);
      const normal = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      const p = center.clone().add(normal.clone().multiplyScalar(0.008));
      const q = new THREE.Quaternion().setFromUnitVectors(from, normal);
      labels.push({ position: p.toArray(), quaternion: [q.x, q.y, q.z, q.w], number: labels.length + 1 });
    }
    return labels;
  }, []);

  /**
   * Clique para rolar o dado
   */
  const rollDice = () => {
    velocity.current.set(
      Math.random() * 0.3,
      Math.random() * 0.3,
      Math.random() * 0.3
    );
    setRolling(true);
  };

  /**
   * Animação contínua
   */
  useFrame(() => {
    if (!meshRef.current) return;

    if (rolling) {
      meshRef.current.rotation.x += velocity.current.x;
      meshRef.current.rotation.y += velocity.current.y;
      meshRef.current.rotation.z += velocity.current.z;

      velocity.current.multiplyScalar(0.97);

      if (velocity.current.length() < 0.01) {
        setRolling(false);
      }
    }
  });

  return (
    <group ref={meshRef} onClick={rollDice}>
      <mesh castShadow receiveShadow>
        <primitive object={geom} attach="geometry" />
        <meshStandardMaterial vertexColors emissive={variantColors.emissive} emissiveIntensity={0.12} metalness={0.35} roughness={0.35} />
      </mesh>
      {faceLabels.map((f, i) => (
        <group key={i} position={f.position} quaternion={f.quaternion}>
          <Text fontSize={0.22} color="#111" outlineWidth={0.02} outlineColor="#fff" anchorX="center" anchorY="middle">
            {String(f.number)}
          </Text>
        </group>
      ))}
    </group>
  );
}

/**
 * Cena principal
 */
export default function D20({ width = 240, height = 240, variant = "purple" }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 4], fov: 80 }}
      style={{ width, height, fontFamily: "monospace" }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[2, 2, 5]}
        intensity={1}
        castShadow
      />

      <D20Mesh variant={variant} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minDistance={3}
        maxDistance={3}
        minPolarAngle={Math.PI / 2 - 0.25}
        maxPolarAngle={Math.PI / 2 + 0.25}
        minAzimuthAngle={-0.3}
        maxAzimuthAngle={0.3}
      />
    </Canvas>
  );
}
