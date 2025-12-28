
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  difficulty: number;
  onComplete: () => void;
  onFail: () => void;
  onSpark: (energyLoss: number) => void;
}

const WeldingGame: React.FC<Props> = ({ difficulty, onComplete, onFail, onSpark }) => {
  const [holes, setHoles] = useState(Array.from({ length: 3 + difficulty }).map((_, i) => ({
    id: i,
    x: 20 + Math.random() * 60,
    y: 20 + Math.random() * 60,
    progress: 0,
    completed: false
  })));
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isWelding, setIsWelding] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      // Add shaking based on difficulty (inverse of skill)
      const shakeX = (Math.random() - 0.5) * (difficulty * 2);
      const shakeY = (Math.random() - 0.5) * (difficulty * 2);
      
      setMousePos({ x: x + shakeX, y: y + shakeY });
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [difficulty]);

  useEffect(() => {
    if (!isWelding) return;

    const interval = setInterval(() => {
      onSpark(0.5); // Drain energy while welding
      
      setHoles(prev => {
        let anyChanged = false;
        const next = prev.map(h => {
          const dist = Math.sqrt(Math.pow(h.x - mousePos.x, 2) + Math.pow(h.y - mousePos.y, 2));
          if (dist < 8 && !h.completed) {
            anyChanged = true;
            const newProgress = h.progress + 2;
            return { ...h, progress: newProgress, completed: newProgress >= 100 };
          }
          return h;
        });

        if (next.every(h => h.completed)) {
          onComplete();
        }
        return anyChanged ? next : prev;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isWelding, mousePos, onComplete, onSpark]);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-[#1a1a1a] flex items-center justify-center p-10 cursor-none"
      onMouseDown={() => setIsWelding(true)}
      onMouseUp={() => setIsWelding(false)}
    >
      <div className="w-full max-w-4xl aspect-video bg-zinc-800 pixel-border relative overflow-hidden flex items-center justify-center">
        {/* The Pipe */}
        <div className="w-full h-40 bg-zinc-600 border-y-8 border-zinc-900 shadow-inner flex items-center justify-center">
            {/* Texture/Reflections */}
            <div className="w-full h-1 bg-white/10 absolute top-1/4"></div>
            <div className="w-full h-4 bg-black/20 absolute bottom-1/4"></div>
        </div>

        {/* Holes */}
        {holes.map(h => (
          <div 
            key={h.id}
            className={`absolute w-10 h-10 rounded-full border-4 ${h.completed ? 'border-zinc-700 bg-zinc-800' : 'border-orange-600 bg-orange-400/20 animate-pulse'}`}
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
          >
            {!h.completed && (
              <div 
                className="h-full bg-blue-500 opacity-50 transition-all"
                style={{ width: `${h.progress}%` }}
              ></div>
            )}
          </div>
        ))}

        {/* Cursor / Torch */}
        <div 
          className="absolute w-64 h-8 pointer-events-none origin-left"
          style={{ 
            left: `${mousePos.x}%`, 
            top: `${mousePos.y}%`, 
            transform: 'rotate(-45deg)' 
          }}
        >
          <div className="w-full h-full bg-zinc-900 border-2 border-zinc-700 rounded-r-lg relative">
             {isWelding && (
               <div className="absolute -left-4 top-1/2 -translate-y-1/2">
                  <div className="w-12 h-12 bg-blue-400 rounded-full animate-ping opacity-75"></div>
                  <div className="w-8 h-8 bg-white rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                  {/* Spark particles */}
                  {Array.from({length: 10}).map((_, i) => (
                    <div 
                      key={i} 
                      className="absolute w-1 h-1 bg-yellow-400 animate-bounce"
                      style={{ 
                        left: Math.random() * 40 - 20, 
                        top: Math.random() * 40 - 20,
                        animationDelay: `${Math.random()}s`
                      }}
                    />
                  ))}
               </div>
             )}
             <div className="w-4 h-full bg-orange-800 absolute -left-2"></div>
          </div>
        </div>

        {/* Instructions */}
        <div className="absolute top-4 left-4 bg-black/60 p-2 text-sm border border-zinc-600">
           УДЕРЖИВАЙ ЛКМ НА ДЫРАХ, ЧТОБЫ ЗАВАРИТЬ ИХ
        </div>
      </div>
    </div>
  );
};

export default WeldingGame;
