import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  SafeAreaView, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Product } from '../src/types/product';
import { analyzeSchijfVanVijf, buildTrafficLights } from '../src/services/schijfVanVijf';
import { getAIAnalysis } from '../src/services/claude';
import { NutriScoreBadge } from '../src/components/NutriScoreBadge';
import { TrafficLightCard } from '../src/components/TrafficLightCard';
import { SchijfVanVijfCard } from '../src/components/SchijfVanVijfCard';
import { AdditivesCard } from '../src/components/AdditivesCard';
import { useSettings } from '../src/context/SettingsContext';

const NOVA_LABELS = {
  1: { label: 'Onbewerkt', color: '#2E7D32', bg: '#E8F5E9' },
  2: { label: 'Licht bewerkt', color: '#558B2F', bg: '#F1F8E9' },
  3: { label: 'Bewerkt', color: '#E65100', bg: '#FFF3E0' },
  4: { label: 'Ultrabewerkt', color: '#C62828', bg: '#FFEBEE' },
};

export default function ProductScreen() {
  const { data } = useLocalSearchParams<{ data: string }>();
  const router = useRouter();
  const { claudeApiKey } = useSettings();

  const [product] = useState<Product>(() => JSON.parse(data ?? '{}'));
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showIngredients, setShowIngredients] = useState(false);

  const schijfAnalysis = analyzeSchijfVanVijf(product);
  const trafficLights = buildTrafficLights(product);

  useEffect(() => {
    if (claudeApiKey && product.name) {
      loadAIAnalysis();
    }
  }, []);

  const loadAIAnalysis = async () => {
    setAiLoading(true);
    try {
      const summary = await getAIAnalysis(product, schijfAnalysis, claudeApiKey);
      setAiSummary(summary);
    } catch {
      setAiSummary('AI-analyse niet beschikbaar. Controleer je API-sleutel in Instellingen.');
    } finally {
      setAiLoading(false);
    }
  };

  const nova = product.novaGroup ? NOVA_LABELS[product.novaGroup] : null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{product.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Product hero */}
        <View style={styles.heroCard}>
          {product.imageUrl && (
            <Image source={{ uri: product.imageUrl }} style={styles.productImage} resizeMode="contain" />
          )}
          <View style={styles.heroInfo}>
            <Text style={styles.productName}>{product.name}</Text>
            {product.brand ? <Text style={styles.brandName}>{product.brand}</Text> : null}
            {product.quantity ? <Text style={styles.quantity}>{product.quantity}</Text> : null}

            <View style={styles.badgeRow}>
              <NutriScoreBadge grade={product.nutriScore} size="small" />
              {nova && (
                <View style={[styles.novaBadge, { backgroundColor: nova.bg }]}>
                  <Text style={[styles.novaText, { color: nova.color }]}>NOVA {product.novaGroup} · {nova.label}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* AI Analysis */}
        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <Text style={styles.aiTitle}>🤖 AI Voedingsanalyse</Text>
            {!claudeApiKey && (
              <TouchableOpacity onPress={() => router.push('/settings')}>
                <Text style={styles.aiSetupLink}>API-sleutel instellen →</Text>
              </TouchableOpacity>
            )}
          </View>
          {aiLoading ? (
            <View style={styles.aiLoading}>
              <ActivityIndicator color="#2E7D32" size="small" />
              <Text style={styles.aiLoadingText}>Analyseren...</Text>
            </View>
          ) : aiSummary ? (
            <Text style={styles.aiText}>{aiSummary}</Text>
          ) : claudeApiKey ? (
            <TouchableOpacity style={styles.aiRetryBtn} onPress={loadAIAnalysis}>
              <Text style={styles.aiRetryText}>Analyse opnieuw starten</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.aiPlaceholder}>
              Stel je Claude API-sleutel in bij Instellingen voor een uitgebreide AI-analyse van dit product.
            </Text>
          )}
        </View>

        {/* Nutriscore full */}
        <View style={styles.nutriScoreCard}>
          <Text style={styles.sectionTitle}>NutriScore</Text>
          <NutriScoreBadge grade={product.nutriScore} size="large" />
        </View>

        {/* Traffic Light */}
        <TrafficLightCard items={trafficLights} />

        {/* Schijf van Vijf */}
        <SchijfVanVijfCard analysis={schijfAnalysis} />

        {/* Additives */}
        <AdditivesCard additives={product.additives} />

        {/* Nutrition table */}
        <View style={styles.nutritionCard}>
          <Text style={styles.sectionTitle}>Voedingswaarden per 100g</Text>
          <NutritionRow label="Energie" value={product.nutriments.energy_kcal_100g} unit="kcal" />
          <NutritionRow label="Koolhydraten" value={product.nutriments.carbohydrates_100g} unit="g" />
          <NutritionRow label="  waarvan suikers" value={product.nutriments.sugars_100g} unit="g" sub />
          <NutritionRow label="Vetten" value={product.nutriments.fat_100g} unit="g" />
          <NutritionRow label="  waarvan verzadigd" value={product.nutriments.saturated_fat_100g} unit="g" sub />
          <NutritionRow label="Eiwitten" value={product.nutriments.proteins_100g} unit="g" />
          <NutritionRow label="Vezels" value={product.nutriments.fiber_100g} unit="g" />
          <NutritionRow label="Zout" value={product.nutriments.salt_100g} unit="g" />
        </View>

        {/* Ingredients */}
        {product.ingredients && (
          <View style={styles.ingredientsCard}>
            <TouchableOpacity
              style={styles.ingredientsHeader}
              onPress={() => setShowIngredients((v) => !v)}
            >
              <Text style={styles.sectionTitle}>Ingrediënten</Text>
              <Text style={styles.toggleIcon}>{showIngredients ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showIngredients && (
              <Text style={styles.ingredientsText}>{product.ingredients}</Text>
            )}
          </View>
        )}

        {/* Allergens */}
        {product.allergens && product.allergens.length > 0 && (
          <View style={styles.allergensCard}>
            <Text style={styles.sectionTitle}>Allergenen</Text>
            <View style={styles.allergenTags}>
              {product.allergens.map((a) => (
                <View key={a} style={styles.allergenTag}>
                  <Text style={styles.allergenText}>{a}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function NutritionRow({ label, value, unit, sub }: { label: string; value?: number; unit: string; sub?: boolean }) {
  if (value === undefined) return null;
  return (
    <View style={[styles.nutritionRow, sub && styles.nutritionRowSub]}>
      <Text style={[styles.nutritionLabel, sub && styles.nutritionLabelSub]}>{label}</Text>
      <Text style={styles.nutritionValue}>{value.toFixed(1)} {unit}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F0' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B5E20',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  backBtn: { width: 40, alignItems: 'flex-start' },
  backIcon: { color: 'white', fontSize: 22, fontWeight: '300' },
  headerTitle: { flex: 1, color: 'white', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  scroll: { flex: 1 },
  scrollContent: { padding: 12 },
  heroCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: { width: 90, height: 120, borderRadius: 8 },
  heroInfo: { flex: 1, justifyContent: 'center', gap: 4 },
  productName: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', lineHeight: 22 },
  brandName: { fontSize: 13, color: '#666' },
  quantity: { fontSize: 12, color: '#888' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4, alignItems: 'center' },
  novaBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  novaText: { fontSize: 11, fontWeight: '700' },
  aiCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  aiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  aiTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  aiSetupLink: { fontSize: 12, color: '#2E7D32', fontWeight: '600' },
  aiLoading: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  aiLoadingText: { color: '#666', fontSize: 13 },
  aiText: { fontSize: 14, color: '#333', lineHeight: 21 },
  aiPlaceholder: { fontSize: 13, color: '#888', lineHeight: 18, fontStyle: 'italic' },
  aiRetryBtn: { backgroundColor: '#E8F5E9', borderRadius: 8, padding: 10, alignItems: 'center' },
  aiRetryText: { color: '#2E7D32', fontWeight: '600', fontSize: 13 },
  nutriScoreCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A', marginBottom: 12 },
  nutritionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EEE',
  },
  nutritionRowSub: { paddingLeft: 16 },
  nutritionLabel: { fontSize: 14, color: '#333' },
  nutritionLabelSub: { fontSize: 13, color: '#666' },
  nutritionValue: { fontSize: 14, fontWeight: '600', color: '#333' },
  ingredientsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  ingredientsHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  toggleIcon: { fontSize: 14, color: '#888' },
  ingredientsText: { fontSize: 13, color: '#555', lineHeight: 20, marginTop: 8 },
  allergensCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  allergenTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  allergenTag: { backgroundColor: '#FFE082', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  allergenText: { fontSize: 12, color: '#5D4037', fontWeight: '600' },
});
