import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, SafeAreaView, StatusBar, Animated, Keyboard,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { fetchProduct, searchProducts } from '../../src/services/openFoodFacts';

type Mode = 'scanner' | 'search';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>('scanner');
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleBarcode = async ({ data }: { data: string }) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);
    setError(null);

    // Flash animation
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.3, duration: 100, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    try {
      const product = await fetchProduct(data);
      if (product) {
        router.push({ pathname: '/product', params: { barcode: data, data: JSON.stringify(product) } });
      } else {
        setError(`Product niet gevonden voor barcode: ${data}`);
      }
    } catch {
      setError('Fout bij ophalen product. Controleer je internetverbinding.');
    } finally {
      setLoading(false);
      setTimeout(() => setScanned(false), 2000);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    Keyboard.dismiss();
    setLoading(true);
    setError(null);

    try {
      const results = await searchProducts(searchQuery.trim());
      if (results.length > 0) {
        router.push({ pathname: '/product', params: { barcode: results[0].barcode, data: JSON.stringify(results[0]) } });
      } else {
        setError('Geen producten gevonden. Probeer een andere zoekterm.');
      }
    } catch {
      setError('Fout bij zoeken. Controleer je internetverbinding.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1B5E20" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>🥦 VoedingsCoach</Text>
        <Text style={styles.subtitle}>Scan of zoek een product</Text>
      </View>

      {/* Mode toggle */}
      <View style={styles.modeToggle}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'scanner' && styles.modeBtnActive]}
          onPress={() => setMode('scanner')}
        >
          <Text style={[styles.modeBtnText, mode === 'scanner' && styles.modeBtnTextActive]}>
            📷 Scannen
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'search' && styles.modeBtnActive]}
          onPress={() => setMode('search')}
        >
          <Text style={[styles.modeBtnText, mode === 'search' && styles.modeBtnTextActive]}>
            🔍 Zoeken
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main content */}
      {mode === 'scanner' ? (
        <View style={styles.cameraContainer}>
          {!permission ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color="#2E7D32" />
            </View>
          ) : !permission.granted ? (
            <View style={styles.centered}>
              <Text style={styles.permissionText}>Camera toegang nodig om te scannen</Text>
              <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
                <Text style={styles.permissionBtnText}>Toestemming geven</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Animated.View style={[styles.cameraWrapper, { opacity: fadeAnim }]}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'] }}
                onBarcodeScanned={scanned ? undefined : handleBarcode}
              />
              {/* Scan overlay */}
              <View style={styles.overlay}>
                <View style={styles.scanFrame}>
                  <View style={[styles.corner, styles.cornerTL]} />
                  <View style={[styles.corner, styles.cornerTR]} />
                  <View style={[styles.corner, styles.cornerBL]} />
                  <View style={[styles.corner, styles.cornerBR]} />
                  {loading && (
                    <View style={styles.scanLoading}>
                      <ActivityIndicator color="white" size="large" />
                      <Text style={styles.scanLoadingText}>Opzoeken...</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.scanHint}>Richt op de barcode van een product</Text>
              </View>
            </Animated.View>
          )}
        </View>
      ) : (
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Productnaam, merk of ingrediënt..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
              autoFocus
            />
            <TouchableOpacity
              style={[styles.searchBtn, loading && styles.searchBtnDisabled]}
              onPress={handleSearch}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={styles.searchBtnText}>Zoek</Text>
              )}
            </TouchableOpacity>
          </View>
          <Text style={styles.searchHint}>
            Tip: zoek op productnaam of merk voor Nederlandse producten
          </Text>
        </View>
      )}

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F0',
  },
  header: {
    backgroundColor: '#1B5E20',
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logo: {
    fontSize: 22,
    fontWeight: '800',
    color: 'white',
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: '#2E7D32',
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  modeBtnTextActive: {
    color: 'white',
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cameraWrapper: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 260,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: 'white',
    borderWidth: 3,
  },
  cornerTL: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0, borderTopLeftRadius: 4 },
  cornerTR: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0, borderTopRightRadius: 4 },
  cornerBL: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0, borderBottomRightRadius: 4 },
  scanLoading: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  scanLoadingText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  scanHint: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  searchContainer: {
    padding: 16,
    paddingTop: 0,
  },
  searchBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  searchBtn: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    paddingHorizontal: 18,
    justifyContent: 'center',
    minWidth: 64,
    alignItems: 'center',
  },
  searchBtnDisabled: {
    opacity: 0.6,
  },
  searchBtnText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
  searchHint: {
    fontSize: 12,
    color: '#888',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  permissionText: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionBtn: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  permissionBtnText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 15,
  },
  errorBox: {
    backgroundColor: '#FFEBEE',
    margin: 16,
    marginTop: 0,
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    color: '#C62828',
    fontSize: 13,
    textAlign: 'center',
  },
});
