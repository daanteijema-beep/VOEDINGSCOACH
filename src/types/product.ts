export interface Nutriments {
  energy_100g?: number;
  energy_kcal_100g?: number;
  proteins_100g?: number;
  carbohydrates_100g?: number;
  sugars_100g?: number;
  fat_100g?: number;
  saturated_fat_100g?: number;
  fiber_100g?: number;
  sodium_100g?: number;
  salt_100g?: number;
  calcium_100g?: number;
  iron_100g?: number;
  vitamin_c_100g?: number;
}

export interface Product {
  barcode: string;
  name: string;
  brand: string;
  imageUrl?: string;
  nutriments: Nutriments;
  nutriScore?: 'a' | 'b' | 'c' | 'd' | 'e';
  novaGroup?: 1 | 2 | 3 | 4;
  ingredients?: string;
  additives: Additive[];
  allergens?: string[];
  categories?: string[];
  quantity?: string;
  servingSize?: string;
}

export interface Additive {
  code: string;
  name: string;
  riskLevel: 'safe' | 'moderate' | 'concern' | 'unknown';
  description: string;
  function: string;
}

export interface SchijfVanVijfAnalysis {
  score: number;
  maxScore: number;
  label: 'uitstekend' | 'goed' | 'matig' | 'slecht';
  categories: SchijfCategory[];
  inSchijf: boolean;
  advice: string;
}

export interface SchijfCategory {
  name: string;
  icon: string;
  status: 'positive' | 'neutral' | 'negative';
  message: string;
}

export interface TrafficLightItem {
  nutrient: string;
  per100g: number;
  unit: string;
  level: 'green' | 'amber' | 'red';
  threshold: { green: number; amber: number };
}

export interface ProductAnalysis {
  product: Product;
  schijfVanVijf: SchijfVanVijfAnalysis;
  trafficLights: TrafficLightItem[];
  aiSummary?: string;
  scanDate: Date;
}
