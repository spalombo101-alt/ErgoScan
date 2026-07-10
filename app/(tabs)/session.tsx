import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../lib/theme';
import { useStore } from '../../lib/store';

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => onChange(n)}>
          <Text style={[styles.star, n <= value && styles.starFilled]}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function SessionScreen() {
  const { items, activeSession, startSession, endSession } = useStore();
  const [elapsed, setElapsed] = useState(0);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const checkedOutItems = items.filter((it) => it.checkedOut);

  useEffect(() => {
    if (!activeSession) {
      setElapsed(0);
      return;
    }
    const id = setInterval(() => setElapsed(Date.now() - activeSession.startTime), 1000);
    return () => clearInterval(id);
  }, [activeSession]);

  const openEndModal = () => {
    const initial: Record<string, number> = {};
    checkedOutItems.forEach((it) => {
      initial[it.id] = 0;
    });
    setRatings(initial);
    setRatingModalVisible(true);
  };

  const confirmEnd = () => {
    endSession(ratings);
    setRatingModalVisible(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>Study Session</Text>

          {!activeSession ? (
            <>
              <Text style={styles.subtitle}>
                Start a session to track how long you study and rate the items you used
                afterward.
              </Text>

              <Text style={styles.label}>Currently checked out</Text>
              {checkedOutItems.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nothing checked out yet — visit the Checkout tab first if you want to track
                  specific items.
                </Text>
              ) : (
                checkedOutItems.map((it) => (
                  <Text key={it.id} style={styles.itemChip}>
                    • {it.name}
                  </Text>
                ))
              )}

              <Pressable style={styles.primaryButton} onPress={startSession}>
                <Text style={styles.primaryButtonText}>Start Study Session</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.timer}>{formatDuration(elapsed)}</Text>
              <Text style={styles.subtitle}>Session in progress. Stay focused!</Text>

              {checkedOutItems.length > 0 && (
                <>
                  <Text style={styles.label}>Items in use</Text>
                  {checkedOutItems.map((it) => (
                    <Text key={it.id} style={styles.itemChip}>
                      • {it.name}
                    </Text>
                  ))}
                </>
              )}

              <Pressable style={styles.endButton} onPress={openEndModal}>
                <Text style={styles.endButtonText}>End Session</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>

      <Modal visible={ratingModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Rate what you used</Text>
            <Text style={styles.modalBody}>
              Your ratings help us recommend the right items next time.
            </Text>
            <ScrollView style={{ maxHeight: 260 }}>
              {checkedOutItems.length === 0 && (
                <Text style={styles.emptyText}>No items were checked out this session.</Text>
              )}
              {checkedOutItems.map((it) => (
                <View key={it.id} style={styles.ratingRow}>
                  <Text style={styles.ratingLabel}>{it.name}</Text>
                  <StarPicker
                    value={ratings[it.id] ?? 0}
                    onChange={(n) => setRatings((prev) => ({ ...prev, [it.id]: n }))}
                  />
                </View>
              ))}
            </ScrollView>
            <Pressable style={styles.primaryButton} onPress={confirmEnd}>
              <Text style={styles.primaryButtonText}>Save & End Session</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: 4, marginBottom: 8 },
  emptyText: { fontSize: 13, color: colors.textMuted, marginBottom: 12, fontStyle: 'italic' },
  itemChip: { fontSize: 14, color: colors.text, marginBottom: 4 },
  timer: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
    marginVertical: 12,
  },
  primaryButton: {
    marginTop: 20,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  endButton: {
    marginTop: 20,
    backgroundColor: colors.danger,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  endButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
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
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 8 },
  modalBody: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ratingLabel: { fontSize: 14, color: colors.text, flex: 1, marginRight: 8 },
  starRow: { flexDirection: 'row' },
  star: { fontSize: 22, color: colors.border, marginLeft: 2 },
  starFilled: { color: colors.accent },
});
