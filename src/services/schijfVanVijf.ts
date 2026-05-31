import { Product, SchijfVanVijfAnalysis, SchijfCategory, TrafficLightItem } from '../types/product';

export function analyzeSchijfVanVijf(product: Product): SchijfVanVijfAnalysis {
  const n = product.nutriments;
  const categories: SchijfCategory[] = [];
  let score = 0;
  const maxScore = 7;

  // 1. Verzadigd vet (< 10% van energie = positief, < 20% = neutraal)
  if (n.saturated_fat_100g !== undefined) {
    if (n.saturated_fat_100g <= 2) {
      categories.push({ name: 'Verzadigd vet', icon: '🥑', status: 'positive', message: `Laag verzadigd vet (${n.saturated_fat_100g}g/100g)` });
      score += 1;
    } else if (n.saturated_fat_100g <= 5) {
      categories.push({ name: 'Verzadigd vet', icon: '🥑', status: 'neutral', message: `Matig verzadigd vet (${n.saturated_fat_100g}g/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Verzadigd vet', icon: '🥑', status: 'negative', message: `Hoog verzadigd vet (${n.saturated_fat_100g}g/100g). Max aanbevolen: 2g/100g` });
    }
  }

  // 2. Suiker (< 5g/100g = positief)
  if (n.sugars_100g !== undefined) {
    if (n.sugars_100g <= 5) {
      categories.push({ name: 'Suiker', icon: '🍬', status: 'positive', message: `Weinig suiker (${n.sugars_100g}g/100g)` });
      score += 1;
    } else if (n.sugars_100g <= 12.5) {
      categories.push({ name: 'Suiker', icon: '🍬', status: 'neutral', message: `Matige hoeveelheid suiker (${n.sugars_100g}g/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Suiker', icon: '🍬', status: 'negative', message: `Veel suiker (${n.sugars_100g}g/100g). Aanbeveling: max 5g/100g` });
    }
  }

  // 3. Zout/Natrium (< 0.3g natrium/100g = positief)
  const sodium = n.sodium_100g ?? (n.salt_100g ? n.salt_100g / 2.5 : undefined);
  if (sodium !== undefined) {
    if (sodium <= 0.3) {
      categories.push({ name: 'Zout', icon: '🧂', status: 'positive', message: `Weinig zout (${(sodium * 2.5).toFixed(2)}g/100g)` });
      score += 1;
    } else if (sodium <= 0.6) {
      categories.push({ name: 'Zout', icon: '🧂', status: 'neutral', message: `Matige hoeveelheid zout (${(sodium * 2.5).toFixed(2)}g/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Zout', icon: '🧂', status: 'negative', message: `Veel zout (${(sodium * 2.5).toFixed(2)}g/100g). Schijf van Vijf max: 0.75g/100g` });
    }
  }

  // 4. Vezels (> 3g/100g = positief)
  if (n.fiber_100g !== undefined) {
    if (n.fiber_100g >= 6) {
      categories.push({ name: 'Vezels', icon: '🌾', status: 'positive', message: `Hoog vezelgehalte (${n.fiber_100g}g/100g)` });
      score += 1;
    } else if (n.fiber_100g >= 3) {
      categories.push({ name: 'Vezels', icon: '🌾', status: 'neutral', message: `Gemiddeld vezelgehalte (${n.fiber_100g}g/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Vezels', icon: '🌾', status: 'negative', message: `Laag vezelgehalte (${n.fiber_100g}g/100g). Aanbeveling: >3g/100g` });
    }
  }

  // 5. Eiwitten (> 5g/100g = positief)
  if (n.proteins_100g !== undefined) {
    if (n.proteins_100g >= 10) {
      categories.push({ name: 'Eiwitten', icon: '💪', status: 'positive', message: `Hoog eiwitgehalte (${n.proteins_100g}g/100g)` });
      score += 1;
    } else if (n.proteins_100g >= 5) {
      categories.push({ name: 'Eiwitten', icon: '💪', status: 'neutral', message: `Gemiddeld eiwitgehalte (${n.proteins_100g}g/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Eiwitten', icon: '💪', status: 'negative', message: `Laag eiwitgehalte (${n.proteins_100g}g/100g)` });
    }
  }

  // 6. NOVA groep (ultrabewerking)
  if (product.novaGroup !== undefined) {
    if (product.novaGroup <= 2) {
      categories.push({ name: 'Bewerking', icon: '🏭', status: 'positive', message: `Minimaal bewerkt (NOVA ${product.novaGroup})` });
      score += 1;
    } else if (product.novaGroup === 3) {
      categories.push({ name: 'Bewerking', icon: '🏭', status: 'neutral', message: `Bewerkt product (NOVA 3)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Bewerking', icon: '🏭', status: 'negative', message: `Ultrabewerkt product (NOVA 4). Schijf van Vijf: vermijd zoveel mogelijk` });
    }
  }

  // 7. Calorieën (< 250 kcal/100g = positief voor maaltijden)
  if (n.energy_kcal_100g !== undefined) {
    if (n.energy_kcal_100g <= 150) {
      categories.push({ name: 'Calorieën', icon: '⚡', status: 'positive', message: `Weinig calorieën (${n.energy_kcal_100g} kcal/100g)` });
      score += 1;
    } else if (n.energy_kcal_100g <= 300) {
      categories.push({ name: 'Calorieën', icon: '⚡', status: 'neutral', message: `Matige caloriehoeveelheid (${n.energy_kcal_100g} kcal/100g)` });
      score += 0.5;
    } else {
      categories.push({ name: 'Calorieën', icon: '⚡', status: 'negative', message: `Calorierijk (${n.energy_kcal_100g} kcal/100g)` });
    }
  }

  const percentage = maxScore > 0 ? score / maxScore : 0;
  let label: SchijfVanVijfAnalysis['label'];
  if (percentage >= 0.75) label = 'uitstekend';
  else if (percentage >= 0.5) label = 'goed';
  else if (percentage >= 0.25) label = 'matig';
  else label = 'slecht';

  const inSchijf = product.nutriScore === 'a' || product.nutriScore === 'b' ||
    (product.novaGroup !== undefined && product.novaGroup <= 2);

  const advice = generateAdvice(label, categories);

  return { score: Math.round(score * 10) / 10, maxScore, label, categories, inSchijf, advice };
}

function generateAdvice(label: SchijfVanVijfAnalysis['label'], categories: SchijfCategory[]): string {
  const negatives = categories.filter((c) => c.status === 'negative').map((c) => c.name.toLowerCase());

  if (label === 'uitstekend') return 'Dit product past uitstekend binnen de Schijf van Vijf. Prima keuze!';
  if (label === 'goed') return 'Goede keuze! Dit product past goed binnen een gezond voedingspatroon.';

  const issues = negatives.length > 0 ? `Let op: hoog gehalte aan ${negatives.join(', ')}.` : '';
  if (label === 'matig') return `Matige keuze. ${issues} Eet dit met mate.`;
  return `Dit product past slecht binnen de Schijf van Vijf. ${issues} Kies liever een gezonder alternatief.`;
}

export function buildTrafficLights(product: Product): TrafficLightItem[] {
  const n = product.nutriments;
  const lights: TrafficLightItem[] = [];

  if (n.fat_100g !== undefined) {
    lights.push({
      nutrient: 'Vet', per100g: n.fat_100g, unit: 'g',
      level: n.fat_100g <= 3 ? 'green' : n.fat_100g <= 17.5 ? 'amber' : 'red',
      threshold: { green: 3, amber: 17.5 },
    });
  }
  if (n.saturated_fat_100g !== undefined) {
    lights.push({
      nutrient: 'Verzadigd vet', per100g: n.saturated_fat_100g, unit: 'g',
      level: n.saturated_fat_100g <= 1.5 ? 'green' : n.saturated_fat_100g <= 5 ? 'amber' : 'red',
      threshold: { green: 1.5, amber: 5 },
    });
  }
  if (n.sugars_100g !== undefined) {
    lights.push({
      nutrient: 'Suiker', per100g: n.sugars_100g, unit: 'g',
      level: n.sugars_100g <= 5 ? 'green' : n.sugars_100g <= 22.5 ? 'amber' : 'red',
      threshold: { green: 5, amber: 22.5 },
    });
  }
  const saltG = n.salt_100g ?? (n.sodium_100g !== undefined ? n.sodium_100g * 2.5 : undefined);
  if (saltG !== undefined) {
    lights.push({
      nutrient: 'Zout', per100g: saltG, unit: 'g',
      level: saltG <= 0.3 ? 'green' : saltG <= 1.5 ? 'amber' : 'red',
      threshold: { green: 0.3, amber: 1.5 },
    });
  }
  if (n.energy_kcal_100g !== undefined) {
    lights.push({
      nutrient: 'Energie', per100g: n.energy_kcal_100g, unit: 'kcal',
      level: n.energy_kcal_100g <= 80 ? 'green' : n.energy_kcal_100g <= 400 ? 'amber' : 'red',
      threshold: { green: 80, amber: 400 },
    });
  }

  return lights;
}
