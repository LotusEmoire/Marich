
import React from 'react';
import { InventoryItem, PlayerStats } from '../types';

interface Props {
  items: InventoryItem[];
  onUse: (item: InventoryItem) => void;
  onClose: () => void;
}

const Inventory: React.FC<Props> = ({ items, onUse, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-[250] backdrop-blur-sm">
      <div className="bg-zinc-900 w-full max-w-lg pixel-border p-6 flex flex-col gap-4 border-zinc-700">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
          <h2 className="text-2xl font-black text-yellow-500 uppercase italic">Вещмешок</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[60vh] space-y-2 pr-2 custom-scrollbar">
          {items.length === 0 ? (
            <div className="text-zinc-600 italic text-center py-10">Пусто... Только пыль и пара электродов.</div>
          ) : (
            items.map(item => (
              <div key={item.id} className="bg-zinc-800 border-2 border-zinc-700 p-3 flex justify-between items-center group">
                <div className="flex flex-col">
                  <span className="text-white font-bold uppercase">{item.name} <span className="text-yellow-500">x{item.quantity}</span></span>
                  <div className="text-[10px] text-zinc-400">
                    {item.energyBonus && <span className="text-yellow-600">⚡+{item.energyBonus} </span>}
                    {item.healthBonus && <span className="text-red-600">❤️+{item.healthBonus} </span>}
                    {item.type === 'clothing' && <span className="text-blue-500">ОДЕЖДА </span>}
                  </div>
                </div>
                <button 
                  onClick={() => onUse(item)}
                  className="bg-blue-700 hover:bg-blue-600 text-white px-4 py-1 pixel-border text-xs font-bold uppercase active:scale-95 transition-all"
                >
                  {item.type === 'clothing' ? 'НАДЕТЬ' : 'ИСПОЛЬЗОВАТЬ'}
                </button>
              </div>
            ))
          )}
        </div>

        <button 
          onClick={onClose}
          className="bg-zinc-800 py-3 pixel-border font-bold uppercase hover:bg-zinc-700"
        >
          ЗАКРЫТЬ
        </button>
      </div>
    </div>
  );
};

export default Inventory;
