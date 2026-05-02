import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import DiceRoller from './DiceRoller';

export default function CombatOverlay() {
  const { combatLog, diceResult } = useGameStore();
  const [hasClickedDice, setHasClickedDice] = useState(false);

  const showOverlay = combatLog !== null;
  const isRolling = showOverlay && hasClickedDice && !diceResult;
  const showResult = diceResult !== null;

  if (!showOverlay) return null;

  const handleDiceClick = () => {
    if (!hasClickedDice) {
      setHasClickedDice(true);
    }
  };

  const handleResult = (result) => {
    const state = useGameStore.getState();
    const { attacker, target, dice, bonus } = state.combatLog;
    
    const finalResult = result + bonus;
    const attackSuccessful = finalResult >= dice;
    
    let damage = 0;
    let targetDestroyed = false;

    if (attackSuccessful) {
      damage = attacker.attack - target.defense;
      if (damage >= target.currentHp || damage > 0) {
        targetDestroyed = true;
      }
    }

    const logMessage = attackSuccessful 
      ? `Ataque efetivo! ${attacker.title} (${result}+${bonus}=${finalResult}) vs DICE ${dice} → ${damage} dano`
      : `Ataque falhou! ${attacker.title} (${result}+${bonus}=${finalResult}) < DICE ${dice}`;

    useGameStore.getState().addEvent(logMessage, attackSuccessful ? 'attack' : 'miss');

    setTimeout(() => {
      const state = useGameStore.getState();
      let attackerX = 0, attackerY = 0;
      
      for (let y = 0; y < state.grid.length; y++) {
        for (let x = 0; x < state.grid[y].length; x++) {
          if (state.grid[y][x].occupied?.id === attacker.id) {
            attackerX = x;
            attackerY = y;
            break;
          }
        }
      }

      const grid = state.grid;
      let targetX = 0, targetY = 0;
      for (let y = 0; y < grid.length; y++) {
        for (let x = 0; x < grid[y].length; x++) {
          if (grid[y][x].occupied?.id === target.id) {
            targetX = x;
            targetY = y;
            break;
          }
        }
      }

      useGameStore.setState(prevState => {
        const newGrid = prevState.grid.map((row, y) =>
          row.map((tile, x) => {
            if (x === targetX && y === targetY && targetDestroyed) {
              return { ...tile, occupied: null };
            }
            if (x === attackerX && y === attackerY && attacker.type === 'criatura') {
              return { ...tile, occupied: { ...tile.occupied, hasAttacked: true } };
            }
            return tile;
          })
        );
        return { grid: newGrid };
      });

      if (targetDestroyed) {
        useGameStore.getState().addEvent(`${target.title} foi destruída!`, 'destroy');
      }

      useGameStore.setState({ 
        isRollingDice: false, 
        diceResult: null,
        attackerCard: null,
        combatLog: null
      });
      setHasClickedDice(false);
    }, 1500);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="bg-gray-900/95 border-2 border-purple-500 rounded-xl p-6 shadow-2xl max-w-md w-full animate-scale-in">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-white mb-3">COMBATE!</h2>
          {combatLog && (
            <div className="flex items-center justify-center gap-4 text-sm flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{combatLog.attacker.icon}</span>
                <span className="text-red-400 font-bold">{combatLog.attacker.title}</span>
              </div>
              <span className="text-white">ataca</span>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{combatLog.target.icon}</span>
                <span className="text-blue-400 font-bold">{combatLog.target.title}</span>
              </div>
            </div>
          )}
        </div>

          <div className="h-48 w-full mb-4 rounded-lg overflow-hidden bg-black/50 border border-white/10">
          <DiceRoller 
            isRolling={isRolling} 
            onDiceClick={handleDiceClick}
            onResult={handleResult}
          />
        </div>

        {!hasClickedDice && (
          <button
            onClick={handleDiceClick}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-lg rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.5)] animate-pulse mb-4"
          >
            🎲 ROLAR DADO
          </button>
        )}

        {showResult && diceResult && (
          <div className="bg-black/50 rounded-lg p-4 text-center">
            <div className="text-lg text-white mb-2">
              Resultado: <span className="text-yellow-400 font-bold text-2xl">{diceResult.final}</span>
            </div>
            <div className="text-sm text-gray-400">
              (Rolagem: {diceResult.roll} + Bônus: {diceResult.bonus >= 0 ? '+' : ''}{diceResult.bonus})
            </div>
            <div className="text-sm text-gray-400 mt-1">
              Dificuldade: {combatLog?.dice}
            </div>
            <div className={`mt-3 text-lg font-bold ${diceResult.final >= combatLog?.dice ? 'text-green-400' : 'text-red-400'}`}>
              {diceResult.final >= combatLog?.dice ? 'ATAQUE EFETIVO!' : 'ATAQUE FALHOU!'}
            </div>
          </div>
        )}

        {hasClickedDice && !showResult && (
          <div className="text-center text-yellow-400 animate-pulse">
            Rolando...
          </div>
        )}
      </div>
    </div>
  );
}
