import { useGameStore } from '../store/gameStore';

export default function HealthBar() {
  const { turn, playerHealth, cpuHealth, playerMaxHealth, cpuMaxHealth } = useGameStore();
  const isPlayerTurn = turn === 'player';

  const getHealthColor = (health, maxHealth) => {
    const percentage = health / maxHealth;
    if (percentage > 0.75) return 'bg-green-500';
    if (percentage > 0.5) return 'bg-yellow-500';
    if (percentage > 0.25) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getHealthWidth = (health, maxHealth) => {
    return `${(health / maxHealth) * 100}%`;
  };

  return (
    <div className="absolute top-16 right-4 z-50 flex flex-col gap-2">
      <div className={`px-4 py-2 rounded-lg border-2 transition-all ${isPlayerTurn ? 'bg-red-900/80 border-red-400' : 'bg-gray-800/80 border-gray-600'}`}>
        <div className="text-xs text-white/70 font-mono mb-1">CPU</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">💀</span>
          <div className="w-32 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full ${getHealthColor(cpuHealth, cpuMaxHealth)} transition-all duration-500`}
              style={{ width: getHealthWidth(cpuHealth, cpuMaxHealth) }}
            />
          </div>
          <span className="text-white font-bold ml-1">{cpuHealth}/{cpuMaxHealth}</span>
        </div>
      </div>

      <div className={`px-4 py-2 rounded-lg border-2 transition-all ${isPlayerTurn ? 'bg-blue-900/80 border-blue-400' : 'bg-gray-800/80 border-gray-600'}`}>
        <div className="text-xs text-white/70 font-mono mb-1">JOGADOR</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl">❤️</span>
          <div className="w-32 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className={`h-full ${getHealthColor(playerHealth, playerMaxHealth)} transition-all duration-500`}
              style={{ width: getHealthWidth(playerHealth, playerMaxHealth) }}
            />
          </div>
          <span className="text-white font-bold ml-1">{playerHealth}/{playerMaxHealth}</span>
        </div>
      </div>
    </div>
  );
}
