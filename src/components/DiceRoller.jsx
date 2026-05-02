import { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

function D20Mesh({ isRolling, onResult, onClick, diceValue = 20 }) {
  const meshRef = useRef();
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const [rolling, setRolling] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const startTime = useRef(0);

  useEffect(() => {
    if (isRolling && !rolling) {
      setRolling(true);
      setShowResult(false);
      setResult(null);
      startTime.current = Date.now();
      velocity.current.set(
        (Math.random() - 0.5) * 0.5,
        Math.random() * 0.4 + 0.3,
        (Math.random() - 0.5) * 0.5
      );
    }
  }, [isRolling, rolling]);

  useFrame(() => {
    if (!meshRef.current) return;

    if (rolling) {
      meshRef.current.rotation.x += velocity.current.x;
      meshRef.current.rotation.y += velocity.current.y;
      meshRef.current.rotation.z += velocity.current.z;

      velocity.current.multiplyScalar(0.97);

      const elapsed = Date.now() - startTime.current;
      if (velocity.current.length() < 0.01 && elapsed > 800) {
        setRolling(false);
        
        const finalRoll = Math.floor(Math.random() * 20) + 1;
        setResult(finalRoll);
        setShowResult(true);
        
        if (onResult) {
          setTimeout(() => onResult(finalRoll), 1200);
        }
      }
    }
  });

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

  const handleClick = (e) => {
    e.stopPropagation();
    if (!rolling && !showResult && isRolling) {
      return;
    }
    if (onClick) {
      onClick();
    }
  };

  return (
    <group ref={meshRef} onClick={handleClick}>
      <mesh castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial 
          vertexColors 
          emissive="#8b5cf6" 
          emissiveIntensity={0.15} 
          metalness={0.35} 
          roughness={0.35} 
        />
      </mesh>
      {faceLabels.map((f, i) => (
        <group key={i} position={f.position} quaternion={f.quaternion}>
          <Text 
            fontSize={0.22} 
            color="#111" 
            outlineWidth={0.02} 
            outlineColor="#fff" 
            anchorX="center" 
            anchorY="middle"
          >
            {String(f.number)}
          </Text>
        </group>
      ))}
      {showResult && result && (
        <group position={[0, 1.5, 0]}>
          <Text 
            fontSize={0.8} 
            color="#22c55e" 
            outlineWidth={0.05} 
            outlineColor="#000"
            anchorX="center" 
            anchorY="middle"
          >
            {String(result)}
          </Text>
        </group>
      )}
    </group>
  );
}

export default function DiceRoller({ isRolling, onResult, onDiceClick }) {
  const handleClick = () => {
    if (onDiceClick) {
      onDiceClick();
    }
  };

  return (
    <Canvas
      shadows
      camera={{ position: [0, 1, 4], fov: 60 }}
      style={{ width: '100%', height: '100%', cursor: isRolling ? 'pointer' : 'default' }}
      onClick={handleClick}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 3, 5]} intensity={1} castShadow />
      <pointLight position={[-2, 2, 2]} intensity={0.3} color="#8b5cf6" />
      
      <D20Mesh 
        isRolling={isRolling} 
        onResult={onResult} 
        onClick={handleClick}
      />
    </Canvas>
  );
}
