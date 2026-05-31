import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  SafeAreaView, ScrollView, Alert,
} from 'react-native';
import { useSettings } from '../../src/context/SettingsContext';

export default function SettingsScreen() {
  const { claudeApiKey, setClaudeApiKey } = useSettings();
  const [draft, setDraft] = useState(claudeApiKey);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setClaudeApiKey(draft.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    Alert.alert('API-sleutel verwijderen', 'Weet je zeker dat je de API-sleutel wilt verwijderen?', [
      { text: 'Annuleren', style: 'cancel' },
      { text: 'Verwijderen', style: 'destructive', onPress: () => { setDraft(''); setClaudeApiKey(''); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⚙️ Instellingen</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* AI Analysis section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Voedingsanalyse</Text>
          <Text style={styles.sectionDesc}>
            Voer je Anthropic API-sleutel in om uitgebreide AI-analyses van producten te ontvangen.
            De analyse gebruikt Claude Haiku en geeft gepersonaliseerd voedingsadvies per product.
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Claude API-sleutel</Text>
            <TextInput
              style={styles.input}
              placeholder="sk-ant-..."
              placeholderTextColor="#BBB"
              value={draft}
              onChangeText={setDraft}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.saveBtn, saved && styles.saveBtnSaved]}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>{saved ? '✓ Opgeslagen' : 'Opslaan'}</Text>
            </TouchableOpacity>
            {claudeApiKey ? (
              <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
                <Text style={styles.clearBtnText}>Verwijderen</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {claudeApiKey ? (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>✅ API-sleutel ingesteld</Text>
            </View>
          ) : (
            <View style={styles.statusBadgeOff}>
              <Text style={styles.statusTextOff}>AI-analyse uitgeschakeld</Text>
            </View>
          )}
        </View>

        {/* About section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Over VoedingsCoach</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Versie</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Databank</Text>
            <Text style={styles.infoValue}>Open Food Facts</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Richtlijn</Text>
            <Text style={styles.infoValue}>Schijf van Vijf (Voedingscentrum)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>AI model</Text>
            <Text style={styles.infoValue}>Claude Haiku</Text>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            ⚠️ VoedingsCoach is bedoeld als informatief hulpmiddel. De analyses zijn gebaseerd op data van Open Food Facts en zijn geen medisch advies. Raadpleeg een diëtist voor persoonlijk voedingsadvies.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F0' },
  header: {
    backgroundColor: '#1B5E20',
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: 'white' },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 12 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
  sectionDesc: { fontSize: 13, color: '#666', lineHeight: 19, marginBottom: 14 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#FAFAFA',
  },
  btnRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2E7D32',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnSaved: { backgroundColor: '#388E3C' },
  saveBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
  clearBtn: {
    backgroundColor: '#FFEBEE',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  clearBtnText: { color: '#C62828', fontWeight: '600', fontSize: 14 },
  statusBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  statusText: { color: '#2E7D32', fontWeight: '600', fontSize: 13 },
  statusBadgeOff: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  statusTextOff: { color: '#888', fontSize: 13 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EEE',
  },
  infoLabel: { fontSize: 14, color: '#555' },
  infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },
  disclaimer: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 12,
  },
  disclaimerText: { fontSize: 12, color: '#666', lineHeight: 18 },
});
