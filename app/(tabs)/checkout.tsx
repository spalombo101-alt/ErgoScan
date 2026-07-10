import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../lib/theme';
import { useStore } from '../../lib/store';

export default function CheckoutScreen() {
  const { items, checkoutItem, returnItem } = useStore();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Olin Library — Ergonomic Materials</Text>
      <Text style={styles.subheading}>
        Check out equipment to bring to your study space. Items stay checked out until you return
        them here.
      </Text>

      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.itemName}>{item.name}</Text>
            <View
              style={[
                styles.statusPill,
                item.checkedOut ? styles.statusPillOut : styles.statusPillIn,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  item.checkedOut ? styles.statusPillTextOut : styles.statusPillTextIn,
                ]}
              >
                {item.checkedOut ? 'Checked Out' : 'Available'}
              </Text>
            </View>
          </View>
          <Text style={styles.itemDescription}>{item.description}</Text>
          <Pressable
            style={item.checkedOut ? styles.returnButton : styles.checkoutButton}
            onPress={() => (item.checkedOut ? returnItem(item.id) : checkoutItem(item.id))}
          >
            <Text
              style={
                item.checkedOut ? styles.returnButtonText : styles.checkoutButtonText
              }
            >
              {item.checkedOut ? 'Return Item' : 'Check Out'}
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  heading: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 6 },
  subheading: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginBottom: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 16, fontWeight: '700', color: colors.text },
  itemDescription: { fontSize: 13, color: colors.textMuted, marginTop: 6, marginBottom: 14, lineHeight: 18 },
  statusPill: { borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  statusPillIn: { backgroundColor: '#E4F1E8' },
  statusPillOut: { backgroundColor: '#FBE9E4' },
  statusPillText: { fontSize: 11, fontWeight: '700' },
  statusPillTextIn: { color: colors.success },
  statusPillTextOut: { color: colors.danger },
  checkoutButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  checkoutButtonText: { color: '#fff', fontWeight: '700' },
  returnButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  returnButtonText: { color: colors.danger, fontWeight: '700' },
});
