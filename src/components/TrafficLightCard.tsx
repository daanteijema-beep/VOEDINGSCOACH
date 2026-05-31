import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrafficLightItem } from '../types/product';

const LIGHT_COLORS = {
  green: { bg: '#E8F5E9', dot: '#2E7D32', text: '#1B5E20' },
  amber: { bg: '#FFF8E1', dot: '#F57F17', text: '#E65100' },
  red: { bg: '#FFEBEE', dot: '#C62828', text: '#B71C1C' },
};

const LEVEL_LABELS = {
  green: 'Laag',
  amber: 'Matig',
  red: 'Hoog',
};

interface Props {
  items: TrafficLightItem[];
}

export function TrafficLightCard({ items }: Props) {
  if (items.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Verkeerslicht</Text>
      <View style={styles.grid}>
        {items.map((item) => {
          const colors = LIGHT_COLORS[item.level];
          return (
            <View key={item.nutrient} style={[styles.item, { backgroundColor: colors.bg }]}>
              <View style={[styles.dot, { backgroundColor: colors.dot }]} />
              <Text style={styles.nutrient}>{item.nutrient}</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {item.per100g.toFixed(1)}{item.unit}
              </Text>
              <Text style={[styles.level, { color: colors.text }]}>
                {LEVEL_LABELS[item.level]}
              </Text>
            </View>
          );
        })}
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
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  item: {
    borderRadius: 10,
    padding: 10,
    minWidth: '29%',
    flex: 1,
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 4,
  },
  nutrient: {
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  level: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
});
