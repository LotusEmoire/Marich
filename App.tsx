
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Scene, PlayerStats, Job, ShopItem, InventoryItem } from './types';
import { INITIAL_PLAYER_STATS, FOOD_ITEMS, CLOTHING_ITEMS, NY_SHOP_ITEMS, VILLAGE_HOUSES } from './constants';
import UIOverlay from './components/UIOverlay';
import CityMap from './components/CityMap';
import WeldingGame from './components/WeldingGame';
import Shop from './components/Shop';
import Inventory from './components/Inventory';
import { generateJobDetails } from './services/geminiService';

const App: React.FC = () => {
  const [scene, setScene] = useState<Scene>(Scene.MAIN_MENU);
  const [stats, setStats] = useState<PlayerStats>(INITIAL_PLAYER_STATS);
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [hospitalTimer, setHospitalTimer] = useState(60);
  const [deathReason, setDeathReason] = useState("");
  const [nextMiniGame, setNextMiniGame] = useState(1800); // 30 mins in seconds

  const statsRef = useRef(stats);
  useEffect(() => { statsRef.current = stats; }, [stats]);

  // Mini-game timer
  useEffect(() => {
    const timer = setInterval(() => {
      setNextMiniGame(prev => {
        if (prev <= 1) {
          setNotification("🎄 НАЧАЛАСЬ ЛОВЛЯ ПОДАРКОВ! +50 МАНДАРИНОК!");
          setStats(s => ({ ...s, mandarins: s.mandarins + 50 }));
          setTimeout(() => setNotification(null), 5000);
          return 1800;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Hospital Countdown Logic
  useEffect(() => {
    let timer: number;
    if (scene === Scene.HOSPITAL) {
      timer = window.setInterval(() => {
        setHospitalTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setScene(Scene.APARTMENT);
            return 60; 
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [scene]);

  // Stats loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (scene === Scene.MAIN_MENU || scene === Scene.HOSPITAL || scene === Scene.DEATH) return;
      setStats(prev => {
        let newEnergy = prev.energy - 0.15;
        let newHealth = prev.health;
        if (newEnergy <= 0) {
          newEnergy = 0;
          newHealth -= 0.6;
          if (newHealth <= 0) { handleDeath("Замерз в сугробе без сил"); return prev; }
        }
        return { ...prev, energy: newEnergy, health: newHealth };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [scene]);

  const handleDeath = (reason: string) => { setDeathReason(reason); setScene(Scene.DEATH); };
  const revive = () => { 
    setStats(s => ({ ...s, health: 100, energy: 50 })); 
    setHospitalTimer(60); 
    setScene(Scene.HOSPITAL); 
  };
  const handleMove = (cost: number) => { setStats(prev => ({ ...prev, energy: Math.max(0, prev.energy - cost) })); };

  const handleInteraction = (type: string, id?: string) => {
    if (type === 'job' && id) {
      const job = activeJobs.find(j => j.id === id);
      if (job) { setCurrentJob(job); setScene(Scene.WELDING); }
    } else if (type === 'store') setScene(Scene.GROCERY);
    else if (type === 'casino') setScene(Scene.CASINO);
    else if (type === 'clothing') setScene(Scene.CLOTHING);
    else if (type === 'ny_shop') setScene(Scene.NY_SHOP);
    else if (type === 'apartment') setScene(Scene.APARTMENT);
  };

  const acceptJob = async (isNY = false) => {
    setShowPhone(false);
    const jobDetails = await generateJobDetails(stats.skillLevel);
    
    let jx, jy;
    if (isNY) {
      jx = 400 + Math.random() * 200;
      jy = 400 + Math.random() * 200;
    } else {
      const randomHouse = VILLAGE_HOUSES[Math.floor(Math.random() * VILLAGE_HOUSES.length)];
      jx = randomHouse.x; jy = randomHouse.y + 40;
    }

    const newJob: Job = {
      id: Math.random().toString(),
      title: isNY ? "🎄 Праздничный монтаж" : jobDetails.title,
      description: isNY ? "Нужно приварить звезду к Ёлке." : jobDetails.description,
      reward: jobDetails.reward,
      mandarinReward: isNY ? 100 : 0,
      difficulty: stats.skillLevel,
      isNY,
      x: jx, y: jy
    };
    setActiveJobs(prev => [...prev, newJob]);
  };

  const completeWelding = () => {
    if (!currentJob) return;
    setStats(prev => ({
      ...prev,
      money: prev.money + currentJob.reward,
      mandarins: prev.mandarins + (currentJob.mandarinReward || 0),
      experience: prev.experience + 50,
      jobsDone: prev.jobsDone + 1,
      skillLevel: Math.floor((prev.experience + 50) / 300) + 1
    }));
    setActiveJobs(prev => prev.filter(j => j.id !== currentJob.id));
    setCurrentJob(null);
    setScene(Scene.CITY);
    setNotification(currentJob.isNY ? "🎄 Мандарины получены! (+100)" : "Работа принята!");
    setTimeout(() => setNotification(null), 3000);
  };

  const buyItem = (item: ShopItem) => {
    const currency = item.currency === 'money' ? 'money' : 'mandarins';
    if (stats[currency] < item.price) return;
    
    setStats(prev => {
      const newInventory = [...prev.inventory];
      const existingItemIndex = newInventory.findIndex(i => i.id === item.id);
      
      if (existingItemIndex > -1) {
        newInventory[existingItemIndex].quantity += 1;
      } else {
        newInventory.push({ ...item, quantity: 1 });
      }

      return {
        ...prev,
        [currency]: prev[currency] - item.price,
        inventory: newInventory
      };
    });
    setNotification(`Куплено: ${item.name}`);
    setTimeout(() => setNotification(null), 2000);
  };

  const useItem = (item: InventoryItem) => {
    setStats(prev => {
      const newInventory = [...prev.inventory];
      const itemIndex = newInventory.findIndex(i => i.id === item.id);
      
      if (itemIndex === -1) return prev;

      let newHealth = Math.min(100, prev.health + (item.healthBonus || 0));
      let newEnergy = Math.min(100, prev.energy + (item.energyBonus || 0));
      let newClothing = prev.activeClothing;

      if (item.type === 'clothing') {
        newClothing = item.name;
        setNotification(`Надето: ${item.name}`);
      } else {
        // Consumable
        newInventory[itemIndex].quantity -= 1;
        if (newInventory[itemIndex].quantity <= 0) {
          newInventory.splice(itemIndex, 1);
        }
        setNotification(`Использовано: ${item.name}`);

        // Handle debuffs (like energy drink crash)
        if (item.debuff) {
          setTimeout(() => {
            setStats(s => ({ ...s, energy: Math.max(0, s.energy + item.debuff!.energy) }));
            setNotification("Эффект энергетика прошел...");
            setTimeout(() => setNotification(null), 2000);
          }, item.debuff.delay);
        }
      }

      setTimeout(() => setNotification(null), 2000);

      return {
        ...prev,
        health: newHealth,
        energy: newEnergy,
        activeClothing: newClothing,
        inventory: newInventory
      };
    });
  };

  return (
    <div className="w-full h-screen relative select-none">
      {scene === Scene.MAIN_MENU && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#0d2a4a] text-white">
           <h1 className="text-8xl font-black italic tracking-tighter text-blue-200">СИМУЛЯТОР СВАРЩИКА</h1>
           <p className="text-red-400 font-bold text-2xl mb-10">🎄 ЗИМНЕЕ ОБНОВЛЕНИЕ 🎄</p>
           <button onClick={() => setScene(Scene.APARTMENT)} className="bg-red-600 p-8 pixel-border text-5xl hover:scale-110 transition-all">ИГРАТЬ</button>
        </div>
      )}

      {scene === Scene.APARTMENT && (
        <div className="w-full h-full bg-[#1a140f] flex items-center justify-center">
          <div className="w-[600px] h-[400px] bg-amber-950 pixel-border relative p-10">
             <div className="text-white font-mono text-center">Твоя теплая изба...</div>
             <button onClick={() => setScene(Scene.CITY)} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-800 text-white p-4 font-bold border-2 border-white">ВЫЙТИ В ХОЛОД</button>
          </div>
        </div>
      )}

      {scene === Scene.CITY && <CityMap activeJobs={activeJobs} onInteract={handleInteraction} onMove={handleMove} onCarHit={() => handleDeath("Сбил снегоуборщик")} />}
      {scene === Scene.WELDING && currentJob && <WeldingGame difficulty={currentJob.difficulty} onComplete={completeWelding} onFail={() => setScene(Scene.CITY)} onSpark={handleMove} />}
      {scene === Scene.GROCERY && <Shop title="СЕЛЬПО" items={FOOD_ITEMS} money={stats.money} mandarins={stats.mandarins} onBuy={buyItem} onClose={() => setScene(Scene.CITY)} />}
      {scene === Scene.CLOTHING && <Shop title="РЫНОК" items={CLOTHING_ITEMS} money={stats.money} mandarins={stats.mandarins} onBuy={buyItem} onClose={() => setScene(Scene.CITY)} />}
      {scene === Scene.NY_SHOP && <Shop title="🎄 ПОДАРКИ У ЁЛКИ" items={NY_SHOP_ITEMS} money={stats.money} mandarins={stats.mandarins} onBuy={buyItem} onClose={() => setScene(Scene.CITY)} />}

      {scene === Scene.CASINO && (
        <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center p-4 z-[100]">
          <h2 className="text-yellow-400 text-4xl font-bold mb-4 italic">КЛУБ "ОГОНЕК"</h2>
          <button onClick={() => {
            if(stats.money >= 50) {
              setStats(s => ({...s, money: s.money - 50}));
              setTimeout(() => {
                const win = Math.random() > 0.5;
                if(win) setStats(s => ({...s, money: s.money + 100}));
                alert(win ? "ВЫИГРЫШ!" : "Мимо...");
              }, 1000);
            }
          }} className="bg-blue-600 p-4 border-4">СТАВКА 50₽</button>
          <button onClick={() => setScene(Scene.CITY)} className="mt-4 text-white">Выйти</button>
        </div>
      )}

      {scene === Scene.DEATH && <div className="fixed inset-0 bg-black flex flex-col items-center justify-center text-white"><h1 className="text-9xl text-red-600">ЗАМЁРЗ...</h1><p className="text-xl mb-10">{deathReason}</p><button onClick={revive} className="bg-white text-black p-4">В ФЕЛЬДШЕРСКИЙ ПУНКТ</button></div>}
      {scene === Scene.HOSPITAL && <div className="fixed inset-0 bg-white flex flex-col items-center justify-center text-black"><div className="text-6xl animate-pulse">00:{hospitalTimer.toString().padStart(2, '0')}</div><h2 className="text-4xl mt-4 uppercase font-black">ФЕЛЬДШЕРСКИЙ ПУНКТ</h2><p className="text-zinc-500">Отогреваем вас горячим чаем...</p></div>}

      {(scene === Scene.CITY || scene === Scene.APARTMENT || scene === Scene.GROCERY || scene === Scene.CLOTHING || scene === Scene.NY_SHOP || scene === Scene.CASINO) && (
        <>
          <UIOverlay stats={stats} onOpenPhone={() => setShowPhone(true)} onOpenInventory={() => setShowInventory(true)} />
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-blue-900/80 px-4 py-1 rounded-full text-[10px] text-blue-200 z-[60] border border-blue-400">
            🎄 До события: {Math.floor(nextMiniGame/60)}м {nextMiniGame%60}с
          </div>
          {notification && (
            <div className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-2 pixel-border font-bold z-[300] animate-bounce">
              {notification}
            </div>
          )}
        </>
      )}

      {showPhone && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[200] backdrop-blur-sm">
           <div className="bg-zinc-800 w-80 h-[500px] pixel-border p-5 flex flex-col gap-4">
              <div className="flex justify-between border-b border-zinc-700 pb-2">
                <span className="text-red-400 font-bold uppercase">Дед-Инфо</span>
                <button onClick={() => setShowPhone(false)}>✕</button>
              </div>
              <button onClick={() => acceptJob(false)} className="bg-blue-600 py-3 font-bold hover:bg-blue-500 transition-colors">Обычный заказ (₽)</button>
              <button onClick={() => acceptJob(true)} className="bg-red-700 py-3 font-bold border-2 border-yellow-400 animate-pulse hover:bg-red-600 transition-colors">🎄 НОВЫЙ ГОД (🍊)</button>
              <div className="flex-1 overflow-y-auto space-y-2 mt-4 custom-scrollbar">
                {activeJobs.map(j => <div key={j.id} className="bg-zinc-900 p-2 text-xs border border-zinc-700">
                  <div className="text-yellow-500 font-bold uppercase">{j.title}</div>
                  <div className="text-green-500">{j.reward}₽ {j.mandarinReward ? `+ ${j.mandarinReward}🍊` : ''}</div>
                </div>)}
              </div>
           </div>
        </div>
      )}

      {showInventory && (
        <Inventory 
          items={stats.inventory} 
          onUse={useItem} 
          onClose={() => setShowInventory(false)} 
        />
      )}
    </div>
  );
};

export default App;
