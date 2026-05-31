import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Additive } from '../types/product';

const RISK_CONFIG = {
  safe: { color: '#2E7D32', bg: '#E8F5E9', label: 'Veilig' },
  moderate: { color: '#E65100', bg: '#FFF3E0', label: 'Matig' },
  concern: { color: '#C62828', bg: '#FFEBEE', label: 'Aandacht' },
  unknown: { color: '#757575', bg: '#F5F5F5', label: 'Onbekend' },
};

interface Props {
  additives: Additive[];
}

export function AdditivesCard({ additives }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (additives.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>Additieven & E-nummers</Text>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>✅ Geen additieven gevonden</Text>
        </View>
      </View>
    );
  }

  const concerns = additives.filter((a) => a.riskLevel === 'concern').length;
  const moderate = additives.filter((a) => a.riskLevel === 'moderate').length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Additieven & E-nummers</Text>
        <Text style={styles.count}>{additives.length} gevonden</Text>
      </View>

      {(concerns > 0 || moderate > 0) && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            {concerns > 0 ? `⚠️ ${concerns} aandachtspunt${concerns > 1 ? 'en' : ''}` : ''}
            {concerns > 0 && moderate > 0 ? '  •  ' : ''}
            {moderate > 0 ? `${moderate} matig risico` : ''}
          </Text>
        </View>
      )}

      <View style={styles.list}>
        {additives.map((additive) => {
          const risk = RISK_CONFIG[additive.riskLevel];
          const isOpen = expanded === additive.code;
          return (
            <TouchableOpacity
              key={additive.code}
              onPress={() => setExpanded(isOpen ? null : additive.code)}
              activeOpacity={0.7}
            >
              <View style={[styles.additiveRow, { borderLeftColor: risk.color }]}>
                <View style={styles.additiveTop}>
                  <View style={styles.codeRow}>
                    <Text style={[styles.code, { color: risk.color }]}>{additive.code}</Text>
                    <Text style={styles.additiveName}>{additive.name}</Text>
                  </View>
                  <View style={[styles.riskBadge, { backgroundColor: risk.bg }]}>
                    <Text style={[styles.riskText, { color: risk.color }]}>{risk.label}</Text>
                  </View>
                </View>
                <Text style={styles.function}>{additive.function}</Text>
                {isOpen && (
                  <Text style={styles.description}>{additive.description}</Text>
                )}
              </View>
            </TouchableOpacity>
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
  count: {
    fontSize: 13,
    color: '#888',
  },
  warningBanner: {
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  warningText: {
    fontSize: 13,
    color: '#E65100',
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  emptyText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  list: {
    gap: 8,
  },
  additiveRow: {
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    padding: 10,
    borderLeftWidth: 3,
  },
  additiveTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  code: {
    fontSize: 13,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  additiveName: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  riskText: {
    fontSize: 11,
    fontWeight: '700',
  },
  function: {
    fontSize: 11,
    color: '#888',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    color: '#555',
    marginTop: 6,
    lineHeight: 17,
  },
});
