import { useGameStore } from '../store/gameStore';

export default function ManaBar() {
  const { turn, playerMana, playerMaxMana, cpuMana, cpuMaxMana, phase } = useGameStore();

  const isPlayerTurn = turn === 'player';

  return (
    <div className="absolute top-4 right-4 z-50 flex gap-4">
      <div className={`px-4 py-2 rounded-lg border-2 transition-all ${isPlayerTurn ? 'bg-blue-900/80 border-blue-400' : 'bg-gray-800/80 border-gray-600'}`}>
        <div className="text-xs text-white/70 font-mono mb-1">JOGADOR</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">💧</span>
          <div className="flex gap-1">
            {Array.from({ length: playerMaxMana }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-6 rounded-sm ${i < playerMana ? 'bg-cyan-400 shadow-[0_0_8px_cyan]' : 'bg-gray-700'}`}
              />
            ))}
          </div>
          <span className="text-white font-bold ml-1">{playerMana}/{playerMaxMana}</span>
        </div>
      </div>

      <div className={`px-4 py-2 rounded-lg border-2 transition-all ${!isPlayerTurn ? 'bg-red-900/80 border-red-400' : 'bg-gray-800/80 border-gray-600'}`}>
        <div className="text-xs text-white/70 font-mono mb-1">CPU</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">💀</span>
          <div className="flex gap-1">
            {Array.from({ length: cpuMaxMana }).map((_, i) => (
              <div
                key={i}
                className={`w-4 h-6 rounded-sm ${i < cpuMana ? 'bg-red-400 shadow-[0_0_8px_red]' : 'bg-gray-700'}`}
              />
            ))}
          </div>
          <span className="text-white font-bold ml-1">{cpuMana}/{cpuMaxMana}</span>
        </div>
      </div>

      <div className="px-4 py-2 rounded-lg bg-black/80 border border-white/20">
        <div className="text-xs text-white/70 font-mono mb-1">FASE</div>
        <div className="text-sm font-bold text-yellow-400 uppercase">
          {phase === 'invoke' ? 'Invocação' : phase === 'attack' ? 'Ataque' : phase}
        </div>
      </div>
    </div>
  );
}
