
import React from 'react';
import { ShopItem } from '../types';

interface Props {
  title: string;
  items: ShopItem[];
  money: number;
  mandarins: number;
  onBuy: (item: ShopItem) => void;
  onClose: () => void;
}

const Shop: React.FC<Props> = ({ title, items, money, mandarins, onBuy, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-[100] backdrop-blur-md">
      <div className="bg-zinc-900 w-full max-w-2xl pixel-border p-8 flex flex-col gap-6 border-red-900">
        <div className="flex justify-between items-center border-b border-zinc-700 pb-4">
          <h2 className="text-3xl font-black text-red-500 uppercase italic tracking-tighter">{title}</h2>
          <div className="flex flex-col items-end">
            <div className="text-2xl text-green-400 font-bold">{money}₽</div>
            <div className="text-xl text-orange-500 font-bold">🍊 {mandarins}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {items.map(item => {
            const currentCurrency = item.currency === 'money' ? money : mandarins;
            const currencySymbol = item.currency === 'money' ? '₽' : '🍊';
            const canAfford = currentCurrency >= item.price;

            return (
              <div key={item.id} className={`bg-zinc-800/80 border-2 p-4 flex flex-col gap-3 group transition-all ${canAfford ? 'border-zinc-700 hover:border-yellow-500' : 'border-red-900/20 opacity-60'}`}>
                <div className="flex justify-between items-start">
                  <span className="text-lg font-bold uppercase text-zinc-100">{item.name}</span>
                  <span className={`text-lg font-bold ${item.currency === 'money' ? 'text-green-400' : 'text-orange-500'}`}>
                    {item.price}{currencySymbol}
                  </span>
                </div>
                
                <div className="text-[10px] space-y-1">
                  {item.energyBonus && <div className="text-yellow-400 font-bold">ЭНЕРГИЯ: +{item.energyBonus}</div>}
                  {item.healthBonus && <div className="text-red-400 font-bold">ЗДОРОВЬЕ: +{item.healthBonus}</div>}
                  {item.type === 'special' && <div className="text-purple-400 font-black animate-pulse">СТАТУС: ЛЕГЕНДА ДЕРЕВНИ</div>}
                  <div className="text-zinc-500 italic">Валюта: {item.currency === 'money' ? 'Рубли' : 'Мандаринки'}</div>
                </div>

                <button 
                  onClick={() => onBuy(item)}
                  disabled={!canAfford}
                  className={`mt-auto py-3 px-4 pixel-border font-black uppercase transition-all active:scale-95 ${
                    canAfford 
                      ? (item.currency === 'money' ? 'bg-green-700 hover:bg-green-600' : 'bg-orange-700 hover:bg-orange-600')
                      : 'bg-zinc-800 cursor-not-allowed text-zinc-600'
                  }`}
                >
                  {canAfford ? 'КУПИТЬ' : 'НЕДОСТАТОЧНО'}
                </button>
              </div>
            );
          })}
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-zinc-800 py-4 pixel-border font-black text-xl uppercase hover:bg-zinc-700 transition-colors border-zinc-600"
        >
          ВЕРНУТЬСЯ
        </button>
      </div>
    </div>
  );
};

export default Shop;
