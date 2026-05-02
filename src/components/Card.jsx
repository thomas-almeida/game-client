
import { useState } from 'react'

const Card =
  ({
    variant = 'purple',
    title = 'Arcane Intellect',
    cost = 3, type = 'spell',
    icon = '📚',
    description = 'Draw 2 cards.',
    onPlay,
    onClick,
    isHovered,
    isSelected,
    attack,
    defense,
    dice
  }) => {
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [raised, setRaised] = useState(false);

    const colors = {
      purple: {
        bg: 'linear-gradient(180deg, rgba(76,29,149,1) 0%, rgba(99,102,241,1) 50%)',
        ring: '#8b5cf6',
        frame: 'rgba(99,102,241,0.4)'
      },
      green: {
        bg: 'linear-gradient(180deg, rgba(6,78,59,1) 0%, rgba(34,197,94,1) 50%)',
        ring: '#22c55e',
        frame: 'rgba(34,197,94,0.35)'
      },
      red: {
        bg: 'linear-gradient(180deg, rgba(127,29,29,1) 0%, rgba(239,68,68,1) 55%)',
        ring: '#ef4444',
        frame: 'rgba(239,68,68,0.35)'
      },
      blue: {
        bg: 'linear-gradient(180deg, rgba(29, 69, 149, 1) 0%, rgba(99, 172, 241, 1) 50%)',
        ring: '#5c64f6ff',
        frame: 'rgba(99,102,241,0.4)'
      },
    }[variant];

    const onMove = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (py - 0.5) * -10;
      const ry = (px - 1) * 10;
      setTilt({ x: rx, y: ry });
    };
    const onEnter = () => {
      setRaised(true);
      playFlopSound();
    };
    const onLeave = () => {
      setRaised(false);
      setTilt({ x: 0, y: 0 });
    };

    const playFlopSound = () => {
      const audio = new Audio('/sounds/flop-card.mp3');
      audio.play();
    };

    const playSelectSound = () => {
      const audio = new Audio('/sounds/select-card.mp3');
      audio.play();
    };

    const handleCardClick = (e) => {
      playSelectSound();
      onClick(e);
    };

    return (
      <div
        onMouseEnter={onEnter}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onClick={handleCardClick}
        className={`group select-none font-mono`}
        style={{
          width: 240,
          height: 310,
          perspective: '1000px',
        }}
      >      <div
        className={`relative shadow-xl transition-transform duration-300 ease-out cursor-pointer ${isSelected ? 'ring-4 ring-yellow-400 ring-offset-2 ring-offset-black' : ''}`}
        style={{
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0) translateY(${raised ? -48 : 0}px) scale(${raised ? 1.07 : 1})`,
          border: `5px solid ${isSelected ? '#fbbf24' : colors.ring}`,
          zIndex: isHovered ? 999 : undefined,
          boxShadow: isSelected 
            ? '0 0 30px rgba(251, 191, 36, 0.6), 0 20px 40px rgba(0,0,0,0.45)' 
            : `0 0 0 2px ${colors.frame} inset, 0 20px 40px rgba(0,0,0,0.45)`
        }}
      >
          <div
            className="absolute inset-0"
            style={{
              background: colors.bg,
              boxShadow: `0 0 0 2px ${colors.frame} inset, 0 20px 40px rgba(0,0,0,0.45)`,
              border: `5px solid rgba(0,0,0,0.45)`
            }}
          />
          <div className="absolute inset-0 p-4">
            <div className="flex items-center justify-between p-2 rounded bg-black/30">
              <span className="text-white tracking-wide font-semibold">{title.toUpperCase()}</span>
              <div
                className="w-6 h-6 rounded bg-yellow-400 text-black font-bold grid place-items-center shadow"
                style={{ boxShadow: '0 2px 6px rgba(255, 251, 0, 0.69)' }}
              >
                {cost}
              </div>
            </div>
            <div className="mt-6 grid place-items-center border border-white/20 bg-black/30 p-2 py-4 rounded">
              <div className="w-20 h-20 grid place-items-center">
                <span className="text-4xl">{icon}</span>
              </div>
            </div>
            <div className="absolute left-4 right-4 bottom-20 h-4 rounded" style={{ background: 'rgba(0,0,0,0.35)', boxShadow: `0 0 0 1px ${colors.frame} inset` }}>
              <div className="w-full h-full grid place-items-center">
                <span className="text-xs uppercase tracking-wider text-white/90">{type}</span>
              </div>
            </div>
            {
              type === 'criatura' ? (
                <div className="absolute left-4 right-4 bottom-5 text-slate-200 text-xs leading-snug grid grid-cols-3 gap-2">
                  <span className="bg-black/30 p-1 px-2 rounded text-center font-bold">
                    <p>ATK</p>
                    <p className='text-lg'>{attack}</p>
                  </span>
                  <span className="bg-black/30 p-1 px-2 rounded text-center font-bold">
                    <p>DEF</p>
                    <p className='text-lg'>{defense}</p>
                  </span>
                  <span className="bg-black/30 p-1 px-2 rounded text-center font-bold">
                    <p>🎲</p>
                    <p className='text-lg'>{dice}</p>
                  </span>
                </div>
              ) : (
                <div className="absolute left-4 right-4 bottom-6 h-12 text-slate-200 text-xs leading-snug bg-black/30 p-2 rounded">
                  {description}
                </div>
              )
            }
          </div>
        </div>
      </div>
    );
  };

export default Card;