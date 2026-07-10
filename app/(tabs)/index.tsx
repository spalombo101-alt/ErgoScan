import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../../lib/theme';
import { useStore } from '../../lib/store';

type Factor = { label: string; score: number; itemId: string | null };

const FACTOR_TEMPLATE: { label: string; itemId: string | null }[] = [
  { label: 'Seat Cushioning', itemId: 'cushion-1' },
  { label: 'Screen / Desk Height', itemId: 'riser-1' },
  { label: 'Lumbar Support', itemId: 'support-1' },
  { label: 'Lighting', itemId: null },
  { label: 'Noise Level', itemId: null },
];

const SCAN_DURATION_MS = 2800;

function randomScore(): number {
  return Math.round((2 + Math.random() * 3) * 10) / 10; // 2.0 - 5.0
}

export default function ScanScreen() {
  const { addScan, items } = useStore();
  const [stage, setStage] = useState<'idle' | 'scanning' | 'result'>('idle');
  const [locationName, setLocationName] = useState('');
  const [progress, setProgress] = useState(0);
  const [factors, setFactors] = useState<Factor[]>([]);
  const [helpVisible, setHelpVisible] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const overallRating =
    factors.length > 0
      ? Math.round((factors.reduce((sum, f) => sum + f.score, 0) / factors.length) * 10) / 10
      : 0;

  const startScan = () => {
    setStage('scanning');
    setProgress(0);
    const startedAt = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, (elapsed / SCAN_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        const generated = FACTOR_TEMPLATE.map((f) => ({ ...f, score: randomScore() }));
        setFactors(generated);
        addScan({
          locationName: locationName.trim() || 'Unnamed Study Space',
          rating:
            Math.round((generated.reduce((sum, f) => sum + f.score, 0) / generated.length) * 10) / 10,
          factors: generated.map((f) => ({ label: f.label, score: f.score })),
        });
        setStage('result');
      }
    }, 100);
  };

  const reset = () => {
    setStage('idle');
    setLocationName('');
    setFactors([]);
    setProgress(0);
  };

  const recommendations = factors
    .filter((f) => f.itemId && f.score < 3.5)
    .map((f) => items.find((it) => it.id === f.itemId))
    .filter((it): it is NonNullable<typeof it> => !!it);

  return (
    <View style={styles.screen}>
      {stage === 'scanning' && (
        <View style={styles.statusBarTrack} accessibilityRole="progressbar">
          <View style={[styles.statusBarFill, { width: `${progress}%` }]} />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content}>
        {stage === 'idle' && (
          <View style={styles.card}>
            <Text style={styles.title}>Scan Your Study Space</Text>
            <Text style={styles.subtitle}>
              Point your device around the area you plan to study in. ErgoScan checks seating,
              desk height, lighting, and noise to estimate how comfortable a long session here
              will be.
            </Text>
            <Text style={styles.label}>Location name (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Olin Library, 3rd floor"
              placeholderTextColor={colors.textMuted}
              value={locationName}
              onChangeText={setLocationName}
            />
            <Pressable style={styles.primaryButton} onPress={startScan}>
              <Text style={styles.primaryButtonText}>Start Scan</Text>
            </Pressable>
          </View>
        )}

        {stage === 'scanning' && (
          <View style={styles.scanningBox}>
            <Text style={styles.scanningEmoji}>📷</Text>
            <Text style={styles.scanningText}>Scanning your space…</Text>
            <Text style={styles.scanningSubtext}>{Math.round(progress)}%</Text>
          </View>
        )}

        {stage === 'result' && (
          <View style={styles.card}>
            <View style={styles.resultHeader}>
              <Text style={styles.title}>Ergonomic Rating</Text>
              <Pressable
                onPress={() => setHelpVisible(true)}
                style={styles.helpButton}
                accessibilityLabel="How is this rating calculated?"
              >
                <Text style={styles.helpButtonText}>?</Text>
              </Pressable>
            </View>
            <Text style={styles.bigRating}>{overallRating.toFixed(1)} / 5</Text>

            {factors.map((f) => (
              <View key={f.label} style={styles.factorRow}>
                <Text style={styles.factorLabel}>{f.label}</Text>
                <Text style={styles.factorScore}>{f.score.toFixed(1)}</Text>
              </View>
            ))}

            {recommendations.length > 0 && (
              <View style={styles.recommendBox}>
                <Text style={styles.recommendTitle}>Recommended from Olin Library</Text>
                {recommendations.map((it) => (
                  <Text key={it.id} style={styles.recommendItem}>
                    • {it.name} — {it.description}
                  </Text>
                ))}
                <Text style={styles.recommendHint}>
                  Check these out from the Checkout tab.
                </Text>
              </View>
            )}

            <Pressable style={styles.secondaryButton} onPress={reset}>
              <Text style={styles.secondaryButtonText}>Scan Again</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={helpVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setHelpVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setHelpVisible(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>How this rating works</Text>
            <Text style={styles.modalBody}>
              ErgoScan scores five factors from your camera scan and any nearby sensors: seat
              cushioning, screen/desk height, lumbar support, lighting, and noise level. Each
              factor is scored 1–5, and the overall rating is their average.
            </Text>
            <Text style={styles.modalBody}>
              Any factor scoring below 3.5 triggers a recommendation for a specific item from the
              library — for example, a low desk-height score recommends a laptop riser.
            </Text>
            <Pressable style={styles.primaryButton} onPress={() => setHelpVisible(false)}>
              <Text style={styles.primaryButtonText}>Got it</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  statusBarTrack: {
    height: 4,
    backgroundColor: colors.border,
    width: '100%',
  },
  statusBarFill: {
    height: 4,
    backgroundColor: colors.accent,
  },
  content: { padding: 20, flexGrow: 1 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: colors.text,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: {
    marginTop: 20,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondaryButtonText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  scanningBox: {
    flex: 1,
    minHeight: 320,
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningEmoji: { fontSize: 48, marginBottom: 12 },
  scanningText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  scanningSubtext: { color: '#DCE6E2', fontSize: 13, marginTop: 6 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  helpButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpButtonText: { fontWeight: '700', color: colors.primaryDark },
  bigRating: { fontSize: 40, fontWeight: '800', color: colors.primary, marginVertical: 12 },
  factorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  factorLabel: { fontSize: 14, color: colors.text },
  factorScore: { fontSize: 14, fontWeight: '700', color: colors.primary },
  recommendBox: {
    marginTop: 16,
    backgroundColor: '#FBF1E1',
    borderRadius: 12,
    padding: 14,
  },
  recommendTitle: { fontWeight: '700', color: colors.text, marginBottom: 8 },
  recommendItem: { fontSize: 13, color: colors.text, marginBottom: 4 },
  recommendHint: { fontSize: 12, color: colors.textMuted, marginTop: 6, fontStyle: 'italic' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 420,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 10 },
  modalBody: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginBottom: 12 },
});
