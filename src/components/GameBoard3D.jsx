import { Canvas } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import { Suspense } from 'react';
import { Tile3DFiber } from './Tile3DFiber'; // Importe o componente acima

export default function GameBoard3D({ tiles, handleTileClick, mid, TILE_SIZE }) {
  return (
    <div style={{ width: '100%', height: '600px', background: '#1a1a1a' }}>
      <Canvas
        shadows
        // Configuração de câmera isométrica
        camera={{ 
          position: [10, 10, 10], // Posição alta e angular
          fov: 30, // FOV baixo ajuda no look isométrico sem ser ortográfico puro
        }}
      >
        {/* ILUMINAÇÃO */}
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[5, 10, 5]} 
          intensity={1} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />

        {/* CONTROLES (Opcional para debug, remova se quiser câmera fixa) */}
        {/* <OrbitControls enableZoom={true} enablePan={true} maxPolarAngle={Math.PI / 2.5} /> */}

        <Suspense fallback={null}>
          <Center> {/* Centraliza o grid automaticamente no mundo */}
            <group>
              {tiles.map((tile) => {
                 // Extraindo X e Y da estrutura do seu tile ou do índice
                 // Assumindo que seu array 'tiles' é plano e você tem x/y nele
                 // Se for array de arrays, precisará de dois maps.
                 // Aqui assumo que o objeto 'tile' tem propriedades x e y.
                 // Se não tiver, passe o índice do map.
                 return (
                   <Tile3DFiber
                     key={`${tile.x}-${tile.y}`}
                     tile={tile}
                     x={tile.x}
                     y={tile.y}
                     mid={mid}
                     onClick={() => handleTileClick(tile)}
                     isHighlighted={tile.isHighlighted}
                     isCardHovered={tile.isCardHovered}
                     TILE_SIZE={TILE_SIZE}
                   />
                 );
              })}
            </group>
          </Center>
        </Suspense>
      </Canvas>
    </div>
  );
}