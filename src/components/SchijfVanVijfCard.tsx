import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SchijfVanVijfAnalysis } from '../types/product';

const LABEL_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  uitstekend: { bg: '#E8F5E9', text: '#1B5E20', border: '#2E7D32' },
  goed: { bg: '#F3F8E8', text: '#33691E', border: '#7CB342' },
  matig: { bg: '#FFF8E1', text: '#E65100', border: '#F57F17' },
  slecht: { bg: '#FFEBEE', text: '#B71C1C', border: '#C62828' },
};

const STATUS_ICONS = {
  positive: '✅',
  neutral: '⚠️',
  negative: '❌',
};

interface Props {
  analysis: SchijfVanVijfAnalysis;
}

export function SchijfVanVijfCard({ analysis }: Props) {
  const colors = LABEL_COLORS[analysis.label];
  const pct = Math.round((analysis.score / analysis.maxScore) * 100);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Schijf van Vijf</Text>
        <View style={[styles.badge, { backgroundColor: colors.bg, borderColor: colors.border }]}>
          <Text style={[styles.badgeText, { color: colors.text }]}>
            {analysis.label.charAt(0).toUpperCase() + analysis.label.slice(1)}
          </Text>
        </View>
      </View>

      {/* Score bar */}
      <View style={styles.scoreRow}>
        <Text style={styles.scoreLabel}>Score: {analysis.score}/{analysis.maxScore}</Text>
        <Text style={styles.scorePct}>{pct}%</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${pct}%` as any, backgroundColor: colors.border }]} />
      </View>

      {analysis.inSchijf && (
        <View style={styles.inSchijfTag}>
          <Text style={styles.inSchijfText}>✓ Past in de Schijf van Vijf</Text>
        </View>
      )}

      <View style={styles.categories}>
        {analysis.categories.map((cat) => (
          <View key={cat.name} style={styles.catRow}>
            <Text style={styles.catIcon}>{STATUS_ICONS[cat.status]}</Text>
            <View style={styles.catText}>
              <Text style={styles.catName}>{cat.icon} {cat.name}</Text>
              <Text style={styles.catMessage}>{cat.message}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.adviceBox}>
        <Text style={styles.adviceText}>{analysis.advice}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  scoreLabel: {
    fontSize: 13,
    color: '#555',
  },
  scorePct: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
  },
  barBg: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginBottom: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  inSchijfTag: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  inSchijfText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '600',
  },
  categories: {
    gap: 8,
    marginBottom: 12,
  },
  catRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  catIcon: {
    fontSize: 14,
    marginTop: 1,
  },
  catText: {
    flex: 1,
  },
  catName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  catMessage: {
    fontSize: 12,
    color: '#666',
    marginTop: 1,
  },
  adviceBox: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 10,
  },
  adviceText: {
    fontSize: 13,
    color: '#444',
    lineHeight: 18,
  },
});
