
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Scene, Job } from '../types';
import { VILLAGE_HOUSES, KEY_BUILDINGS } from '../constants';

interface Props {
  activeJobs: Job[];
  onInteract: (type: 'job' | 'store' | 'casino' | 'apartment' | 'clothing' | 'ny_shop', id?: string) => void;
  onMove: (energyCost: number) => void;
  onCarHit: () => void;
}

const Snowfall = () => (
  <div className="fixed inset-0 pointer-events-none z-[100]">
    {Array.from({ length: 50 }).map((_, i) => (
      <div
        key={i}
        className="absolute bg-white rounded-full opacity-60 animate-snow"
        style={{
          width: Math.random() * 4 + 2 + 'px',
          height: Math.random() * 4 + 2 + 'px',
          left: Math.random() * 100 + '%',
          top: -10 + 'px',
          animationDuration: Math.random() * 3 + 2 + 's',
          animationDelay: Math.random() * 5 + 's',
        }}
      />
    ))}
    <style>{`
      @keyframes snow {
        0% { transform: translateY(0) translateX(0); }
        100% { transform: translateY(105vh) translateX(20px); }
      }
      .animate-snow { animation: snow linear infinite; }
    `}</style>
  </div>
);

const CityMap: React.FC<Props> = ({ activeJobs, onInteract, onMove, onCarHit }) => {
  const [pos, setPos] = useState({ x: 920, y: 920 });
  const [cars, setCars] = useState<{ id: number; x: number; y: number; dir: 'h' | 'v'; speed: number; laneOffset: number }[]>([]);
  const [lastDir, setLastDir] = useState<'l' | 'r'>('r');
  
  const keysPressed = useRef<Set<string>>(new Set());
  const posRef = useRef(pos);
  useEffect(() => { posRef.current = pos; }, [pos]);

  useEffect(() => {
    const initialCars = Array.from({ length: 6 }).map((_, i) => {
      const isHorizontal = Math.random() > 0.5;
      const laneOffset = Math.random() > 0.5 ? 25 : -25;
      return {
        id: i,
        dir: isHorizontal ? 'h' as const : 'v' as const,
        x: isHorizontal ? Math.random() * 2000 : 1000 + laneOffset,
        y: isHorizontal ? 1000 + laneOffset : Math.random() * 2000,
        speed: (4 + Math.random() * 6) * (laneOffset > 0 ? 1 : -1),
        laneOffset
      };
    });
    setCars(initialCars);
  }, []);

  useEffect(() => {
    const moveInterval = setInterval(() => {
      if (keysPressed.current.size === 0) return;
      const step = 10; 
      let dx = 0, dy = 0;
      if (keysPressed.current.has('w') || keysPressed.current.has('arrowup') || keysPressed.current.has('ц')) dy -= step;
      if (keysPressed.current.has('s') || keysPressed.current.has('arrowdown') || keysPressed.current.has('ы')) dy += step;
      if (keysPressed.current.has('a') || keysPressed.current.has('arrowleft') || keysPressed.current.has('ф')) { dx -= step; setLastDir('l'); }
      if (keysPressed.current.has('d') || keysPressed.current.has('arrowright') || keysPressed.current.has('в')) { dx += step; setLastDir('r'); }

      if (dx !== 0 || dy !== 0) {
        setPos(prev => ({
          x: Math.max(0, Math.min(2000, prev.x + dx)),
          y: Math.max(0, Math.min(2000, prev.y + dy))
        }));
        onMove(0.04);
      }
    }, 16);
    return () => clearInterval(moveInterval);
  }, [onMove]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current.add(key);
      if (key === 'e' || key === 'у') {
        const currentPos = posRef.current;
        activeJobs.forEach(j => {
          if (Math.sqrt(Math.pow(j.x - currentPos.x, 2) + Math.pow(j.y - currentPos.y, 2)) < 80) onInteract('job', j.id);
        });
        KEY_BUILDINGS.forEach(b => {
          if (Math.sqrt(Math.pow(b.x - currentPos.x, 2) + Math.pow(b.y - currentPos.y, 2)) < 100) onInteract(b.type as any);
        });
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => keysPressed.current.delete(e.key.toLowerCase());
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
  }, [activeJobs, onInteract]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCars(prev => prev.map(c => {
        let nx = c.x, ny = c.y;
        if (c.dir === 'h') nx += c.speed; else ny += c.speed;
        if (nx > 2100) nx = -100; else if (nx < -100) nx = 2100;
        if (ny > 2100) ny = -100; else if (ny < -100) ny = 2100;
        if (Math.sqrt(Math.pow(nx - pos.x, 2) + Math.pow(ny - pos.y, 2)) < 50) onCarHit();
        return { ...c, x: nx, y: ny };
      }));
    }, 30);
    return () => clearInterval(interval);
  }, [pos, onCarHit]);

  return (
    <div className="relative w-full h-full bg-[#e0f7fa] overflow-hidden">
      <Snowfall />
      <div 
        className="absolute transition-transform duration-75 ease-out"
        style={{ transform: `translate(${window.innerWidth/2 - pos.x}px, ${window.innerHeight/2 - pos.y}px)` }}
      >
        {/* Snowy Ground */}
        <div className="w-[2000px] h-[2000px] bg-[#fdfdfd] relative border-8 border-blue-100 shadow-inner">
           {/* Snow drifts */}
           {Array.from({length: 40}).map((_, i) => (
             <div key={i} className="absolute bg-blue-50/50 rounded-full blur-xl" style={{ 
               width: 200, height: 100, left: Math.random()*1800, top: Math.random()*1800 
             }}></div>
           ))}
        </div>

        {/* Roads (Snow-covered dirt) */}
        <div className="absolute top-[950px] left-0 w-[2000px] h-[100px] bg-[#d1c4b2] border-y-4 border-[#bcaea1]"></div>
        <div className="absolute top-0 left-[950px] w-[100px] h-[2000px] bg-[#d1c4b2] border-x-4 border-[#bcaea1]"></div>

        {/* Village Houses */}
        {VILLAGE_HOUSES.map((h, i) => (
          <div key={i} className="absolute" style={{ left: h.x - 56, top: h.y - 56 }}>
            <Building label={h.label} color="bg-amber-800" hasSnow />
          </div>
        ))}

        {/* NY Area - Special decorations */}
        <div className="absolute left-[400px] top-[400px] w-[300px] h-[300px] border-4 border-dashed border-red-400 rounded-full flex items-center justify-center bg-red-100/20">
            <div className="text-red-600 font-bold animate-pulse uppercase text-center text-xs">Новогодняя зона<br/>🎄🎁🎅</div>
        </div>

        {KEY_BUILDINGS.map((b, i) => (
          <div key={i} className="absolute" style={{ left: b.x - 56, top: b.y - 56 }}>
            <Building label={b.label} color={b.color} isNY={b.type === 'ny_shop'} />
          </div>
        ))}

        {/* Jobs with NY markers */}
        {activeJobs.map(job => (
          <div key={job.id} className="absolute" style={{ left: job.x - 16, top: job.y - 16 }}>
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center border-2 border-white animate-bounce shadow-lg">
               <span className="text-white font-bold text-xs">{job.isNY ? '🎁' : '!'}</span>
            </div>
            {job.isNY && <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[8px] bg-red-800 text-white px-1 font-bold rounded">100 🍊</div>}
          </div>
        ))}

        {/* Cars */}
        {cars.map(car => (
          <div key={car.id} className={`absolute w-14 h-9 border-2 border-black ${car.id % 2 === 0 ? 'bg-blue-800' : 'bg-red-900'}`}
            style={{ left: car.x, top: car.y, transform: car.dir === 'v' ? `rotate(${car.speed > 0 ? 90 : 270}deg)` : `rotate(${car.speed > 0 ? 0 : 180}deg)` }}>
            <div className="w-1.5 h-1 bg-white absolute top-0 left-1 opacity-40"></div> {/* Snow on car */}
          </div>
        ))}

        {/* Player Sprite */}
        <div className="absolute w-14 h-14 flex flex-col items-center justify-center z-50 transition-all duration-75"
          style={{ left: pos.x - 28, top: pos.y - 28 }}>
          <div className="text-[10px] bg-red-800/80 px-1 mb-1 whitespace-nowrap text-white border border-red-400 font-bold uppercase tracking-tighter">Сварщик-Мороз</div>
          <div className="relative w-10 h-12" style={{ transform: lastDir === 'l' ? 'scaleX(-1)' : 'none' }}>
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-3 bg-red-600 rounded-full border border-white"></div> {/* Santa Hat */}
            <div className="w-5 h-5 bg-[#ffdbac] border-2 border-black mx-auto mt-2"></div>
            <div className="w-8 h-6 bg-red-700 border-2 border-black -mt-1 mx-auto"></div>
            <div className="flex justify-center gap-1 -mt-1"><div className="w-3 h-3 bg-zinc-800 border-2 border-black"></div><div className="w-3 h-3 bg-zinc-800 border-2 border-black"></div></div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 bg-black/80 p-3 pixel-border text-sm flex flex-col gap-1 border-blue-400">
        <div className="text-red-400 font-bold uppercase tracking-wider">🎄 Новогодний ивент</div>
        <div className="text-zinc-300">Собирай мандарины за задания!</div>
        <div className="text-blue-300">Беги к Ёлке (500, 500) для покупок!</div>
      </div>
    </div>
  );
};

const Building = ({ label, color, isNY, hasSnow }: { label: string; color: string; isNY?: boolean; hasSnow?: boolean }) => (
  <div className={`w-28 h-28 ${color} border-4 border-zinc-900 flex flex-col items-center justify-end p-2 shadow-2xl overflow-hidden relative`}>
    {isNY && <div className="absolute top-2 w-full flex justify-center gap-1"><div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div><div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div></div>}
    <div className="absolute -top-2 w-[110%] h-6 bg-white border-b-2 border-blue-100 z-10 shadow-sm"></div> {/* Snow on roof */}
    <div className="bg-black/80 px-1 text-[9px] text-center w-full z-20 font-bold text-white border-t border-zinc-700 truncate">{label}</div>
    <div className="w-8 h-12 bg-amber-950 border-x-4 border-t-4 border-zinc-900 absolute bottom-0 z-10"></div>
  </div>
);

export default CityMap;
