
import React from 'react';
import { PlayerStats } from '../types';

interface Props {
  stats: PlayerStats;
  onOpenPhone: () => void;
  onOpenInventory: () => void; // New callback
}

const UIOverlay: React.FC<Props> = ({ stats, onOpenPhone, onOpenInventory }) => {
  return (
    <div className="fixed top-0 left-0 w-full p-4 pointer-events-none z-50 flex justify-between items-start">
      <div className="bg-black/70 p-4 pixel-border flex flex-col gap-2 pointer-events-auto border-blue-900/50">
        <div className="flex items-center gap-2">
          <span className="w-20 text-red-500 font-bold">HP</span>
          <div className="w-48 h-6 bg-gray-900 border-2 border-gray-700 relative overflow-hidden">
            <div className="h-full bg-red-600 transition-all duration-300" style={{ width: `${Math.max(0, stats.health)}%` }} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold">{Math.floor(stats.health)} / 100</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-20 text-yellow-500 font-bold">ENERGY</span>
          <div className="w-48 h-6 bg-gray-900 border-2 border-gray-700 relative overflow-hidden">
            <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${Math.max(0, stats.energy)}%` }} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-black font-bold">{Math.floor(stats.energy)} / 100</span>
          </div>
        </div>

        <div className="mt-2 flex flex-col gap-1 border-t border-gray-700 pt-2">
          <div className="flex justify-between text-xl">
             <span className="text-green-400 font-bold">{stats.money}₽</span>
             <span className="text-blue-400 font-bold">LVL {stats.skillLevel}</span>
          </div>
          <div className="flex items-center gap-2 bg-orange-950/40 p-1 border border-orange-800/50 rounded">
             <span className="text-orange-500 font-bold text-lg animate-pulse">🍊 {stats.mandarins}</span>
             <span className="text-[10px] text-orange-200/50 uppercase">Мандаринки</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2 pointer-events-auto">
        <button 
          onClick={onOpenPhone}
          className="bg-zinc-800 p-3 pixel-border hover:bg-zinc-700 active:translate-y-1 transition-transform group border-red-900"
        >
          <div className="w-10 h-16 bg-zinc-900 border-2 border-zinc-600 rounded-sm relative flex flex-col items-center justify-center">
            <div className="w-6 h-10 bg-red-900/40 mb-1"></div>
            <div className="w-2 h-2 rounded-full bg-zinc-600"></div>
            <span className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[10px] px-1 rounded-full font-bold">!</span>
          </div>
          <div className="text-[10px] mt-1 text-center font-bold text-red-200 uppercase">Дед-Инфо</div>
        </button>

        <button 
          onClick={onOpenInventory}
          className="bg-zinc-800 p-3 pixel-border hover:bg-zinc-700 active:translate-y-1 transition-transform group border-zinc-600"
        >
          <div className="w-12 h-12 bg-zinc-900 border-2 border-zinc-600 rounded-sm flex items-center justify-center relative">
             <div className="w-8 h-8 bg-amber-900 border-2 border-amber-950 rounded-b-lg"></div>
             <div className="absolute top-2 w-8 h-2 bg-amber-800 border-2 border-amber-950"></div>
             {stats.inventory.length > 0 && (
               <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[8px] px-1 rounded-full font-bold">
                 {stats.inventory.reduce((acc, i) => acc + i.quantity, 0)}
               </span>
             )}
          </div>
          <div className="text-[10px] mt-1 text-center font-bold text-zinc-300 uppercase">Вещмешок</div>
        </button>
      </div>
    </div>
  );
};

export default UIOverlay;
