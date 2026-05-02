import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { useFrame } from '@react-three/fiber';
import { Center, OrbitControls } from '@react-three/drei';
import useGameStore from './store/gameStore';
import Tile3DFiber from './components/Tile3DFiber';
import Hand from './components/Hand';
import Slot from './components/Slot';
import EventLog from './components/EventLog';
import ManaBar from './components/ManaBar';
import HealthBar from './components/HealthBar';
import CombatOverlay from './components/CombatOverlay';
import { cpuAI } from './utils/ai';

function FPSCounter({ setFps }) {
  let frames = 0;
  let prevTime = performance.now();

  useFrame(() => {
    frames++;
    const time = performance.now();
    if (time >= prevTime + 1000) {
      setFps(Math.round((frames * 1000) / (time - prevTime)));
      frames = 0;
      prevTime = time;
    }
  });
  return null;
}

function TurnButton() {
  const { turn, endTurn, phase, setPhase, isRollingDice, combatLog } = useGameStore();
  const isPlayerTurn = turn === 'player';
  const inCombat = combatLog !== null;

  const handleClick = () => {
    if (!isPlayerTurn || inCombat) return;
    
    if (phase === 'invoke') {
      setPhase('attack');
    } else if (phase === 'attack') {
      endTurn();
    }
  };

  const getButtonText = () => {
    if (!isPlayerTurn) return 'Turno da CPU';
    if (inCombat) return '';
    return phase === 'invoke' ? 'Passar para Ataque' : 'Finalizar Turno';
  };

  const isDisabled = !isPlayerTurn || inCombat;

  if (inCombat) return null;

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled}
      className={`absolute top-24 right-4 z-50 px-6 py-3 rounded-lg font-bold text-lg transition-all
        ${isPlayerTurn 
          ? 'bg-yellow-600 hover:bg-yellow-500 text-white shadow-[0_0_15px_rgba(234,179,8,0.5)]' 
          : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
    >
      {getButtonText()}
    </button>
  );
}

function RestartButton() {
  const resetGame = useGameStore(state => state.resetGame);
  
  return (
    <button
      onClick={resetGame}
      className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-red-600/80 hover:bg-red-500 text-white text-sm font-bold transition-all"
    >
      Reiniciar Jogo
    </button>
  );
}

export default function TacticalRPG() {
  const [fps, setFps] = useState(0);
  
  const { 
    grid, 
    turn, 
    phase, 
    playerHand, 
    selectedCard, 
    setSelectedCard,
    attackerCard,
    setAttackerCard,
    isRollingDice,
    invokeCard,
    getTerrainBuff,
    addEvent,
    combatLog,
    gameOver,
    resetGame
  } = useGameStore();

  const [targetCard, setTargetCard] = useState(null);

  const gridSize = grid.length;

  useEffect(() => {
    if (combatLog === null && targetCard) {
      setAttackerCard(null);
      setTargetCard(null);
    }
  }, [combatLog]);

  useEffect(() => {
    addEvent('Jogo started!', 'info');
    addEvent('Seu turno! Ganha 3 mana.', 'info');
  }, []);

  useEffect(() => {
    if (turn === 'cpu') {
      cpuAI();
    }
  }, [turn]);

  const handleCardClick = (card, event) => {
    event.preventDefault();
    if (isRollingDice || targetCard) return;

    if (phase === 'invoke') {
      setSelectedCard(card);
      addEvent(`Selecione tile para invocar ${card.title}`, 'info');
    } else if (phase === 'attack') {
      if (card.type === 'criatura' && !card.hasAttacked) {
        setAttackerCard(card);
        addEvent(`Selecione alvo para ${card.title} atacar`, 'attack');
      } else {
        addEvent('Esta carta já atacou ou não pode atacar!', 'error');
      }
    }
  };

  const handleTileClick = (x, y, tile) => {
    if (isRollingDice || targetCard) return;

    const isPlayerTile = tile.owner === 'player';
    const isCpuTile = tile.owner === 'cpu';

    if (selectedCard && isPlayerTile && phase === 'invoke') {
      const isEnchantment = selectedCard.type === 'feitiço';
      
      if (isEnchantment) {
        invokeCard(selectedCard, x, y);
        setSelectedCard(null);
        return;
      }
      
      if (!tile.occupied) {
        invokeCard(selectedCard, x, y);
        setSelectedCard(null);
        return;
      }
    }

    if (phase === 'attack') {
      if (attackerCard && isCpuTile && tile.occupied && (tile.occupied.type === 'criatura' || tile.occupied.type === 'construção')) {
        setTargetCard({ ...tile.occupied, gridX: x, gridY: y });
        addEvent(`Selecionado ${tile.occupied.title} como alvo`, 'info');
        return;
      }

      if (!attackerCard && isPlayerTile && tile.occupied && tile.occupied.type === 'criatura' && !tile.occupied.hasAttacked) {
        setAttackerCard({ ...tile.occupied, gridX: x, gridY: y });
        addEvent(`Selecionado ${tile.occupied.title} para atacar`, 'attack');
        return;
      }

      if (attackerCard && targetCard && isPlayerTile && tile.occupied?.id === attackerCard.id) {
        setAttackerCard(null);
        setTargetCard(null);
        addEvent('Seleção cancelada', 'info');
        return;
      }
    }
  };

  const getHighlightedTiles = () => {
    const highlighted = [];
    
    if (selectedCard && phase === 'invoke') {
      const isEnchantment = selectedCard.type === 'feitiço';
      
      grid.forEach((row, y) => {
        row.forEach((tile, x) => {
          if (tile.owner === 'player') {
            if (isEnchantment) {
              highlighted.push({ x, y });
            } else if (!tile.occupied) {
              highlighted.push({ x, y });
            }
          }
        });
      });
      return highlighted;
    }

    if (phase === 'attack') {
      if (!attackerCard) {
        grid.forEach((row, y) => {
          row.forEach((tile, x) => {
            if (tile.owner === 'player' && tile.occupied && tile.occupied.type === 'criatura' && !tile.occupied.hasAttacked) {
              highlighted.push({ x, y });
            }
          });
        });
        return highlighted;
      }

      if (attackerCard && !targetCard) {
        grid.forEach((row, y) => {
          row.forEach((tile, x) => {
            if (tile.owner === 'cpu' && tile.occupied && (tile.occupied.type === 'criatura' || tile.occupied.type === 'construção')) {
              highlighted.push({ x, y });
            }
          });
        });
        return highlighted;
      }
    }

    return highlighted;
  };

  const highlightedTiles = getHighlightedTiles();

  const confirmAttack = () => {
    if (!attackerCard || !targetCard) return;

    const state = useGameStore.getState();
    const diceBonus = state.turn === 'player' ? (state.playerDiceBonus || 0) : (state.cpuDiceBonus || 0);
    const terrainBuff = state.getTerrainBuff(attackerCard.gridX, attackerCard.gridY);
    const creatureEnchantBonus = state.getEnchantmentBonus(attackerCard.gridX, attackerCard.gridY);
    const totalBonus = diceBonus + terrainBuff + creatureEnchantBonus;

    useGameStore.setState({
      isRollingDice: true,
      combatLog: { 
        attacker: attackerCard, 
        target: targetCard, 
        dice: attackerCard.dice, 
        bonus: totalBonus
      }
    });
  };

  const tileBuffs = useMemo(() => {
    const buffs = {};
    const state = useGameStore.getState();
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        buffs[`${x},${y}`] = state.getBuffInfo(x, y);
      }
    }
    return buffs;
  }, [grid]);

  const drawCard = () => {
    useGameStore.getState().drawCard('player');
  };

  return (
    <div className="w-full h-screen bg-neutral-900 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-50 bg-black/80 px-3 py-1 rounded border border-white/20 font-mono text-xs">
        <span className="text-white/50 mr-2">FPS:</span>
        <span className={fps < 30 ? "text-red-500" : fps < 55 ? "text-yellow-500" : "text-green-400"}>
          {fps}
        </span>
      </div>

      <EventLog />
      <ManaBar />
      <HealthBar />
      <TurnButton />
      
      {attackerCard && targetCard && phase === 'attack' && !isRollingDice && (
        <div className="absolute top-32 right-4 z-50">
          <div className="bg-black/90 border-2 border-red-500 rounded-lg p-3 mb-2 text-center">
            <div className="text-white text-sm mb-1">
              <span className="text-red-400 font-bold">{attackerCard.title}</span>
              <span className="text-white mx-2">ataca</span>
              <span className="text-blue-400 font-bold">{targetCard.title}</span>
            </div>
          </div>
          <button
            onClick={confirmAttack}
            className="w-full px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-lg rounded-lg shadow-[0_0_15px_rgba(220,38,38,0.5)] animate-pulse"
          >
            ⚔️ CONFIRMAR ATAQUE
          </button>
          <button
            onClick={() => { setAttackerCard(null); setTargetCard(null); addEvent('Ataque cancelado', 'info'); }}
            className="w-full mt-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded"
          >
            Cancelar
          </button>
        </div>
      )}

      <RestartButton />
      <CombatOverlay />

      {gameOver && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80">
          <div className={`text-center p-8 rounded-2xl border-4 ${gameOver === 'victory' ? 'bg-green-900/90 border-green-400' : 'bg-red-900/90 border-red-400'}`}>
            <div className="text-6xl mb-4">{gameOver === 'victory' ? '🏆' : '💀'}</div>
            <div className={`text-4xl font-bold mb-4 ${gameOver === 'victory' ? 'text-green-400' : 'text-red-400'}`}>
              {gameOver === 'victory' ? 'VOCÊ VENCEU!' : 'VOCÊ PERDEU!'}
            </div>
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-bold text-xl rounded-lg border-2 border-white/50 transition-all"
            >
              Jogar Novamente
            </button>
          </div>
        </div>
      )}

      <div className="absolute inset-0 z-0">
        <Canvas
          shadows
          camera={{ position: [8.75, 11.23, 2.40], fov: 30 }}
        >
          <color attach="background" args={['#171717']} />
          <FPSCounter setFps={setFps} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

          <Suspense fallback={null}>
            <Center>
              <group rotation={[0, -Math.PI / -2.4, 0]}>
                {grid.map((row, y) =>
                  row.map((tile, x) => (
                    <Tile3DFiber
                      key={`${x}-${y}`}
                      tile={tile}
                      x={x}
                      y={y}
                      mid={gridSize / 2}
                      isHighlighted={highlightedTiles.some(ht => ht.x === x && ht.y === y)}
                      isAttacker={attackerCard && tile.occupied?.id === attackerCard.id}
                      buffInfo={tileBuffs[`${x},${y}`]}
                      onClick={() => handleTileClick(x, y, tile)}
                    />
                  ))
                )}
              </group>
            </Center>
          </Suspense>

          <OrbitControls
            enableRotate={false}
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 5}
            makeDefault
            target={[0.58, -0.43, 0.14]}
          />
        </Canvas>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none flex justify-center pb-4">
        <div className="pointer-events-auto">
          <Hand
            cards={playerHand}
            setIsCardHovered={() => {}}
            onCardClick={handleCardClick}
            drawCards={drawCard}
            selectedCard={selectedCard}
          />
        </div>
      </div>

      {selectedCard && phase === 'invoke' && (
        <div className="absolute top-20 w-full text-center z-10 pointer-events-none">
          <span className="bg-black/70 text-white px-4 py-2 rounded-full text-sm font-semibold border border-green-500/50 animate-pulse">
            Selecione uma tile verde para invocar {selectedCard.title}
          </span>
        </div>
      )}

      {attackerCard && phase === 'attack' && (
        <div className="absolute top-20 w-full text-center z-10 pointer-events-none">
          <span className="bg-black/70 text-white px-4 py-2 rounded-full text-sm font-semibold border border-red-500/50 animate-pulse">
            Selecione um alvo (criatura ou construção) para {attackerCard.title} atacar
          </span>
        </div>
      )}
    </div>
  );
}
