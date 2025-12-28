
export enum Scene {
  MAIN_MENU = 'MAIN_MENU',
  APARTMENT = 'APARTMENT',
  CITY = 'CITY',
  WELDING = 'WELDING',
  CASINO = 'CASINO',
  HOSPITAL = 'HOSPITAL',
  DEATH = 'DEATH',
  GROCERY = 'GROCERY',
  CLOTHING = 'CLOTHING',
  NY_SHOP = 'NY_SHOP'
}

export interface PlayerStats {
  health: number;
  energy: number;
  money: number;
  mandarins: number;
  skillLevel: number;
  experience: number;
  jobsDone: number;
  achievements: string[];
  activeClothing: string;
  inventory: InventoryItem[]; // New inventory field
}

export interface Job {
  id: string;
  title: string;
  reward: number;
  mandarinReward?: number;
  difficulty: number;
  description: string;
  x: number;
  y: number;
  isNY?: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  currency: 'money' | 'mandarins';
  energyBonus?: number;
  healthBonus?: number;
  type: 'food' | 'clothing' | 'accessory' | 'special';
  debuff?: { energy: number; delay: number };
}

export interface InventoryItem extends ShopItem {
  quantity: number;
}
