import Anthropic from '@anthropic-ai/sdk';
import { Product, SchijfVanVijfAnalysis } from '../types/product';

export async function getAIAnalysis(
  product: Product,
  schijf: SchijfVanVijfAnalysis,
  apiKey: string
): Promise<string> {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const n = product.nutriments;
  const nutritionSummary = [
    n.energy_kcal_100g !== undefined && `Energie: ${n.energy_kcal_100g} kcal`,
    n.proteins_100g !== undefined && `Eiwitten: ${n.proteins_100g}g`,
    n.carbohydrates_100g !== undefined && `Koolhydraten: ${n.carbohydrates_100g}g`,
    n.sugars_100g !== undefined && `Suikers: ${n.sugars_100g}g`,
    n.fat_100g !== undefined && `Vet: ${n.fat_100g}g`,
    n.saturated_fat_100g !== undefined && `Verzadigd vet: ${n.saturated_fat_100g}g`,
    n.fiber_100g !== undefined && `Vezels: ${n.fiber_100g}g`,
    n.salt_100g !== undefined && `Zout: ${n.salt_100g}g`,
  ].filter(Boolean).join(', ');

  const additiveCodes = product.additives.map((a) => `${a.code} (${a.name})`).join(', ') || 'geen';
  const schijfLabel = schijf.label;
  const novaLabel = product.novaGroup ? `NOVA ${product.novaGroup}` : 'onbekend';

  const prompt = `Je bent een Nederlandse voedingscoach. Analyseer dit voedingsproduct kort en bondig in het Nederlands.

Product: ${product.name} (${product.brand})
Voedingswaarden per 100g: ${nutritionSummary}
NutriScore: ${product.nutriScore?.toUpperCase() ?? 'onbekend'}
Bewerkingsgraad: ${novaLabel}
Schijf van Vijf beoordeling: ${schijfLabel}
Additieven: ${additiveCodes}
${product.ingredients ? `Ingrediënten: ${product.ingredients.substring(0, 300)}` : ''}

Geef een analyse van max 150 woorden met:
1. Korte algemene beoordeling (1 zin)
2. Top 2 positieve punten (als die er zijn)
3. Top 2 aandachtspunten
4. Advies: voor wie is dit product geschikt?

Wees eerlijk, concreet en gebruik begrijpelijke taal voor de gemiddelde consument.`;

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 400,
    messages: [{ role: 'user', content: prompt }],
  });

  const block = message.content[0];
  return block.type === 'text' ? block.text : 'Analyse niet beschikbaar.';
}
