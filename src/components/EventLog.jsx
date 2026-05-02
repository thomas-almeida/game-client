import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

const typeColors = {
  info: 'text-cyan-400',
  invoke: 'text-green-400 font-bold',
  attack: 'text-red-500 font-bold',
  buff: 'text-yellow-400',
  miss: 'text-gray-500 line-through',
  destroy: 'text-orange-500 font-bold bg-orange-500/10',
  error: 'text-red-400',
  cpu: 'text-purple-400 italic'
};

export default function EventLog() {
  const eventLog = useGameStore(state => state.eventLog);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [eventLog]);

  return (
    <div className="absolute top-12 left-4 z-50 w-100 h-[90%] overflow-hidden rounded-lg">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
        <div className="text-xs text-white/50 font-mono uppercase tracking-wider">
          Event Log
        </div>
        <div className="text-xs text-white/30 font-mono">
          {eventLog.length} msgs
        </div>
      </div>
      <div 
        ref={scrollRef}
        className="h-[calc(100%-40px)] overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent"
      >
        {eventLog.map((event) => (
          <div 
            key={event.id} 
            className={`text-xs font-mono py-1 px-2 rounded ${typeColors[event.type] || 'text-white'}`}
          >
            <span className="text-white/40 mr-1">{event.timestamp}</span>
            {event.message}
          </div>
        ))}
        {eventLog.length === 0 && (
          <div className="text-xs text-white/30 font-mono text-center py-4">Aguardando eventos...</div>
        )}
      </div>
    </div>
  );
}
