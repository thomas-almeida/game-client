import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Edges, useTexture, Text } from '@react-three/drei';
import * as THREE from 'three';

const BOX_HEIGHT = 0.3;
const HOVER_LIFT = 0.2;
const TILE_SCALE = 0.95;

export default function Tile3DFiber({
  tile,
  x,
  y,
  onClick,
  mid,
  isHighlighted,
  isAttacker,
  buffInfo,
  isCardHovered
}) {
  const meshRef = useRef();
  const [hovered, setHover] = useState(false);

  const getTileColor = () => {
    if (tile.occupied && tile.occupied.type === 'terreno') {
      const title = tile.occupied.title.toLowerCase();
      if (title.includes('mar')) return '#3b82f6';
      if (title.includes('vale')) return '#22c55e';
      if (title.includes('montanha')) return '#71717a';
      if (title.includes('vulcão') || title.includes('vulcao')) return '#ef4444';
    }
    
    return tile.type === 'white' ? '#e5e5e5' : '#4ade80';
  };

  const currentColor = getTileColor();
  const isBuffSource = buffInfo?.isSource;
  const hasBuff = buffInfo !== null;
  const buffColor = buffInfo?.buffColor;

  const texture = useTexture('/terrain/grass.webp', (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });

  const materialProps = useMemo(() => {
    if (tile.type === 'grass') {
      return { map: texture, color: '#ffffff' };
    }
    return { color: '#636363ff' };
  }, [tile.type, texture]);

  const gapSize = 0;
  const zPosition = y + (tile.owner === 'player' && y === mid ? gapSize : 0);

  useFrame((state) => {
    if (!meshRef.current) return;

    const targetY = hovered ? HOVER_LIFT : 0;
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.1);

    if (isAttacker) {
      const t = state.clock.getElapsedTime();
      const scaleBase = 1;
      const pulseSpeed = 12;
      const pulseAmount = 0.01;

      const scaleVar = Math.sin(t * pulseSpeed) * pulseAmount;
      meshRef.current.scale.set(
        TILE_SCALE + scaleVar,
        1 + scaleVar,
        TILE_SCALE + scaleVar
      );
    } else if (isHighlighted) {
      meshRef.current.scale.set(TILE_SCALE, 1, TILE_SCALE);
    } else {
      meshRef.current.scale.set(TILE_SCALE, 1, TILE_SCALE);
    }
  });

  const outlineColor = tile.owner === 'player' 
    ? (isHighlighted ? '#fbbe248b' : '#60a5fa') 
    : (isHighlighted ? '#ef444493' : '#475569');

  const cardHasAttacked = tile.occupied?.hasAttacked;

  const getOverlayOpacity = () => {
    if (!hasBuff) return 0;
    if (isBuffSource) return 0;
    return 0.4;
  };

  return (
    <group position={[x, 0, zPosition]}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <boxGeometry args={[1, BOX_HEIGHT, 1]} />
        <meshStandardMaterial
          color={isHighlighted ? '#fbbf24' : currentColor}
          roughness={0.8}
        />
        <Edges
          threshold={15}
          color={isHighlighted ? '#fbbf24' : (tile.type === 'white' ? "#353535" : "#166534")}
        />
      </mesh>

      {hasBuff && !isBuffSource && (
        <mesh position={[0, BOX_HEIGHT / 2 + 0.01, 0]}>
          <boxGeometry args={[0.95, 0.02, 0.95]} />
          <meshStandardMaterial 
            color={buffColor} 
            transparent 
            opacity={0.5} 
          />
        </mesh>
      )}

      {tile.occupied && !tile.occupied.isEnchantment && (
        <Html
          position={[0, 0.5, 0]}
          center
          style={{ pointerEvents: 'none' }}
          zIndexRange={[100, 0]}
        >
          <div
            className='text-4xl flex flex-col items-center relative'
            style={{
              transform: 'scale(1.6) rotateX(-0deg)',
              filter: cardHasAttacked ? 'grayscale(100%) opacity(0.7)' : 'drop-shadow(0px 10px 5px rgba(0,0,0,0.3))'
            }}
          >
            {tile.occupied.icon}
            {cardHasAttacked && (
              <div className="text-xs text-red-500 font-bold mt-1">⛔</div>
            )}
            {tile.enchantments && tile.enchantments.length > 0 && (
              <div className="absolute -bottom-1 -right-1 flex gap-0.5">
                {tile.enchantments.map((enchant, idx) => (
                  <span 
                    key={idx}
                    className="text-sm"
                    style={{
                      filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.5))'
                    }}
                  >
                    {enchant.icon}
                  </span>
                ))}
              </div>
            )}
          </div>
        </Html>
      )}

      {tile.enchantments && tile.enchantments.length > 0 && !tile.occupied && (
        <Html
          position={[0.35, 0.15, 0.35]}
          center
          style={{ pointerEvents: 'none' }}
          zIndexRange={[100, 0]}
        >
          <div className="flex gap-0.5">
            {tile.enchantments.map((enchant, idx) => (
              <span 
                key={idx}
                className=""
                style={{
                  filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.5))'
                }}
              >
                {enchant.icon}
              </span>
            ))}
          </div>
        </Html>
      )}
    </group>
  );
}
