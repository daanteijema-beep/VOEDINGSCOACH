import axios from 'axios';
import { Product, Additive } from '../types/product';
import { ADDITIVES_DB } from './additives';

const BASE_URL = 'https://world.openfoodfacts.org/api/v2/product';

interface OFFProduct {
  product_name?: string;
  product_name_nl?: string;
  brands?: string;
  image_url?: string;
  image_front_url?: string;
  nutriments?: Record<string, number>;
  nutriscore_grade?: string;
  nova_group?: number;
  ingredients_text?: string;
  ingredients_text_nl?: string;
  additives_tags?: string[];
  allergens_hierarchy?: string[];
  categories_tags?: string[];
  quantity?: string;
  serving_size?: string;
}

export async function fetchProduct(barcode: string): Promise<Product | null> {
  try {
    const response = await axios.get(`${BASE_URL}/${barcode}`, {
      params: {
        fields: [
          'product_name', 'product_name_nl', 'brands', 'image_url',
          'image_front_url', 'nutriments', 'nutriscore_grade', 'nova_group',
          'ingredients_text', 'ingredients_text_nl', 'additives_tags',
          'allergens_hierarchy', 'categories_tags', 'quantity', 'serving_size',
        ].join(','),
      },
      headers: {
        'User-Agent': 'VoedingsCoach/1.0 (daanteijema@gmail.com)',
      },
    });

    if (response.data.status === 0) return null;

    const off: OFFProduct = response.data.product;
    return mapToProduct(barcode, off);
  } catch {
    return null;
  }
}

export async function searchProducts(query: string): Promise<Product[]> {
  try {
    const response = await axios.get('https://world.openfoodfacts.org/cgi/search.pl', {
      params: {
        search_terms: query,
        search_simple: 1,
        action: 'process',
        json: 1,
        page_size: 10,
        fields: 'code,product_name,product_name_nl,brands,image_url,nutriments,nutriscore_grade,nova_group,additives_tags,allergens_hierarchy,categories_tags,quantity',
        lc: 'nl',
        cc: 'nl',
      },
      headers: {
        'User-Agent': 'VoedingsCoach/1.0 (daanteijema@gmail.com)',
      },
    });

    return (response.data.products || [])
      .map((p: OFFProduct & { code?: string }) => mapToProduct(p.code || '', p))
      .filter((p: Product) => p.name);
  } catch {
    return [];
  }
}

function mapToProduct(barcode: string, off: OFFProduct): Product {
  const additives = (off.additives_tags || [])
    .map((tag) => {
      const code = tag.replace('en:', '').toUpperCase();
      return resolveAdditive(code);
    })
    .filter(Boolean) as Additive[];

  const nutriments = off.nutriments || {};

  return {
    barcode,
    name: off.product_name_nl || off.product_name || 'Onbekend product',
    brand: off.brands || '',
    imageUrl: off.image_front_url || off.image_url,
    nutriments: {
      energy_100g: nutriments['energy-kj_100g'] ?? nutriments['energy_100g'],
      energy_kcal_100g: nutriments['energy-kcal_100g'],
      proteins_100g: nutriments['proteins_100g'],
      carbohydrates_100g: nutriments['carbohydrates_100g'],
      sugars_100g: nutriments['sugars_100g'],
      fat_100g: nutriments['fat_100g'],
      saturated_fat_100g: nutriments['saturated-fat_100g'],
      fiber_100g: nutriments['fiber_100g'],
      sodium_100g: nutriments['sodium_100g'],
      salt_100g: nutriments['salt_100g'],
    },
    nutriScore: off.nutriscore_grade as Product['nutriScore'],
    novaGroup: off.nova_group as Product['novaGroup'],
    ingredients: off.ingredients_text_nl || off.ingredients_text,
    additives,
    allergens: (off.allergens_hierarchy || []).map((a) => a.replace('en:', '')),
    categories: (off.categories_tags || [])
      .filter((c) => c.startsWith('nl:') || c.startsWith('en:'))
      .map((c) => c.replace(/^(nl:|en:)/, '')),
    quantity: off.quantity,
    servingSize: off.serving_size,
  };
}

function resolveAdditive(code: string): Additive | null {
  const entry = ADDITIVES_DB[code];
  if (!entry) {
    return {
      code,
      name: code,
      riskLevel: 'unknown',
      description: 'Geen informatie beschikbaar',
      function: 'Onbekend',
    };
  }
  return { code, ...entry };
}
