import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../lib/theme';
import { itemName, useStore } from '../../lib/store';
import { RatingChart } from '../../components/RatingChart';
import { useState } from 'react';

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDuration(startMs: number, endMs: number): string {
  const totalMinutes = Math.round((endMs - startMs) / 60000);
  if (totalMinutes < 1) return '<1 min';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export default function HistoryScreen() {
  const { items, sessions, stats } = useStore();
  const [summaryVisible, setSummaryVisible] = useState(false);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Study History</Text>
          <Pressable style={styles.summaryButton} onPress={() => setSummaryVisible(true)}>
            <Text style={styles.summaryButtonText}>View Summary</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Item Ratings Over Time</Text>
          <RatingChart items={items} sessions={sessions} />
        </View>

        <Text style={styles.sectionTitle}>Past Sessions</Text>
        {sessions.length === 0 && (
          <Text style={styles.emptyText}>
            No sessions logged yet. Start one from the Session tab.
          </Text>
        )}
        {[...sessions].reverse().map((s) => (
          <View key={s.id} style={styles.sessionCard}>
            <View style={styles.sessionHeaderRow}>
              <Text style={styles.sessionDate}>{formatDate(s.startTime)}</Text>
              <Text style={styles.sessionDuration}>
                {formatDuration(s.startTime, s.endTime)}
              </Text>
            </View>
            {s.itemIds.length === 0 ? (
              <Text style={styles.emptyText}>No items used this session.</Text>
            ) : (
              s.itemIds.map((id) => (
                <View key={id} style={styles.sessionItemRow}>
                  <Text style={styles.sessionItemName}>{itemName(items, id)}</Text>
                  <Text style={styles.sessionItemRating}>
                    {s.ratings[id] ? `★ ${s.ratings[id]}` : 'Not rated'}
                  </Text>
                </View>
              ))
            )}
          </View>
        ))}
      </ScrollView>

      <Modal visible={summaryVisible} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setSummaryVisible(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Your Top Picks</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Most Frequently Used</Text>
              <Text style={styles.summaryValue}>
                {stats.mostUsedItem ? itemName(items, stats.mostUsedItem) : 'Not enough data yet'}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Highest Rated</Text>
              <Text style={styles.summaryValue}>
                {stats.highestRatedItem
                  ? itemName(items, stats.highestRatedItem)
                  : 'Not enough data yet'}
              </Text>
            </View>
            <Text style={styles.modalHint}>
              Based on your past study sessions — check these out again next time.
            </Text>
            <Pressable style={styles.primaryButton} onPress={() => setSummaryVisible(false)}>
              <Text style={styles.primaryButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text },
  summaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  summaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
    alignItems: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 12, alignSelf: 'flex-start' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10 },
  emptyText: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic', marginBottom: 10 },
  sessionCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  sessionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  sessionDate: { fontSize: 13, fontWeight: '700', color: colors.text },
  sessionDuration: { fontSize: 13, color: colors.textMuted },
  sessionItemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  sessionItemName: { fontSize: 13, color: colors.text },
  sessionItemRating: { fontSize: 13, color: colors.accent, fontWeight: '700' },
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
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 14 },
  summaryRow: { marginBottom: 12 },
  summaryLabel: { fontSize: 12, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryValue: { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: 2 },
  modalHint: { fontSize: 12, color: colors.textMuted, fontStyle: 'italic', marginTop: 4, marginBottom: 16 },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
});
