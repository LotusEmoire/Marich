
import { ShopItem, PlayerStats } from './types';

export const INITIAL_PLAYER_STATS: PlayerStats = {
  health: 100,
  energy: 100,
  money: 200,
  mandarins: 0,
  skillLevel: 1,
  experience: 0,
  jobsDone: 0,
  achievements: [],
  activeClothing: 'Роба',
  inventory: [] // Initialize empty inventory
};

export const FOOD_ITEMS: ShopItem[] = [
  { id: 'energy_drink', name: 'Энергетик', price: 50, currency: 'money', energyBonus: 70, type: 'food', debuff: { energy: -20, delay: 30000 } },
  { id: 'burger', name: 'Бургер', price: 120, currency: 'money', energyBonus: 40, healthBonus: 10, type: 'food' },
  { id: 'water', name: 'Вода', price: 20, currency: 'money', energyBonus: 20, type: 'food' }
];

export const NY_SHOP_ITEMS: ShopItem[] = [
  { id: 'santa_hat', name: 'Шапка Деда Мороза', price: 500, currency: 'mandarins', type: 'clothing' },
  { id: 'sparkler', name: 'Бенгальский огонь', price: 100, currency: 'mandarins', type: 'accessory' },
  { id: 'tangerine_box', name: 'Ящик мандаринов', price: 1000, currency: 'mandarins', energyBonus: 100, type: 'food' },
  { id: '5_bridges', name: '5 ЗОЛОТЫХ МОСТОВ', price: 1000000, currency: 'mandarins', type: 'special' }
];

export const CLOTHING_ITEMS: ShopItem[] = [
  { id: 'tshirt', name: 'Футболка Nike', price: 1500, currency: 'money', type: 'clothing' },
  { id: 'jacket', name: 'Куртка Nike', price: 3500, currency: 'money', type: 'clothing' },
  { id: 'boots', name: 'Ботинки Nike', price: 2500, currency: 'money', type: 'clothing' },
  { id: 'cap', name: 'Кепка', price: 500, currency: 'money', type: 'clothing' }
];

export const MAP_SIZE = { width: 2000, height: 2000 };

const generateVillageHouses = () => {
  const h = [];
  const steps = [150, 300, 450, 600, 750, 1250, 1400, 1550, 1700, 1850];
  steps.forEach(x => {
    h.push({ x, y: 880, label: "Изба", type: 'house' });
    h.push({ x, y: 1120, label: "Изба", type: 'house' });
  });
  steps.forEach(y => {
    h.push({ x: 880, y, label: "Изба", type: 'house' });
    h.push({ x: 1120, y, label: "Изба", type: 'house' });
  });
  return h;
};

export const VILLAGE_HOUSES = generateVillageHouses();

export const KEY_BUILDINGS = [
  { x: 920, y: 920, label: "ТВОЙ ДОМ", type: 'apartment', color: "bg-amber-900" },
  { x: 1080, y: 920, label: "СЕЛЬПО", type: 'store', color: "bg-emerald-900" },
  { x: 920, y: 1080, label: "КЛУБ 'ОГОНЕК'", type: 'casino', color: "bg-indigo-900" },
  { x: 1080, y: 1080, label: "РЫНОК", type: 'clothing', color: "bg-stone-800" },
  { x: 500, y: 500, label: "НОВОГОДНЯЯ ЁЛКА", type: 'ny_shop', color: "bg-red-800" },
];
