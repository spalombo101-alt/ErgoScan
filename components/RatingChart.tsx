import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { colors } from '../lib/theme';
import type { LibraryItem, SessionRecord } from '../lib/store';

const PALETTE = [colors.primary, colors.accent, '#7A5AC8', '#C0503F'];

const CHART_WIDTH = 320;
const CHART_HEIGHT = 180;
const PADDING = { top: 16, right: 16, bottom: 28, left: 28 };

export function RatingChart({
  items,
  sessions,
}: {
  items: LibraryItem[];
  sessions: SessionRecord[];
}) {
  const itemIds = Array.from(
    new Set(sessions.flatMap((s) => Object.keys(s.ratings)))
  );

  if (itemIds.length === 0 || sessions.length === 0) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>
          Rate items after a study session to see trends here.
        </Text>
      </View>
    );
  }

  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const maxIndex = Math.max(sessions.length - 1, 1);

  const xFor = (i: number) => PADDING.left + (i / maxIndex) * plotWidth;
  const yFor = (rating: number) => PADDING.top + plotHeight - ((rating - 1) / 4) * plotHeight;

  return (
    <View>
      <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
        {[1, 2, 3, 4, 5].map((tick) => (
          <Line
            key={tick}
            x1={PADDING.left}
            x2={CHART_WIDTH - PADDING.right}
            y1={yFor(tick)}
            y2={yFor(tick)}
            stroke={colors.border}
            strokeWidth={1}
          />
        ))}
        {[1, 2, 3, 4, 5].map((tick) => (
          <SvgText
            key={`label-${tick}`}
            x={PADDING.left - 8}
            y={yFor(tick) + 4}
            fontSize={9}
            fill={colors.textMuted}
            textAnchor="end"
          >
            {tick}
          </SvgText>
        ))}

        {itemIds.map((itemId, idx) => {
          const points = sessions
            .map((s, sessionIdx) => ({ sessionIdx, rating: s.ratings[itemId] }))
            .filter((p): p is { sessionIdx: number; rating: number } => p.rating !== undefined);

          if (points.length === 0) return null;
          const color = PALETTE[idx % PALETTE.length];
          const polylinePoints = points
            .map((p) => `${xFor(p.sessionIdx)},${yFor(p.rating)}`)
            .join(' ');

          return (
            <React.Fragment key={itemId}>
              <Polyline points={polylinePoints} fill="none" stroke={color} strokeWidth={2} />
              {points.map((p) => (
                <Circle
                  key={`${itemId}-${p.sessionIdx}`}
                  cx={xFor(p.sessionIdx)}
                  cy={yFor(p.rating)}
                  r={3}
                  fill={color}
                />
              ))}
            </React.Fragment>
          );
        })}
      </Svg>

      <View style={styles.legend}>
        {itemIds.map((itemId, idx) => (
          <View key={itemId} style={styles.legendRow}>
            <View style={[styles.legendSwatch, { backgroundColor: PALETTE[idx % PALETTE.length] }]} />
            <Text style={styles.legendLabel}>
              {items.find((it) => it.id === itemId)?.name ?? itemId}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F5F3',
    borderRadius: 12,
  },
  emptyText: { color: colors.textMuted, fontSize: 13, textAlign: 'center', paddingHorizontal: 20 },
  legend: { marginTop: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  legendSwatch: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendLabel: { fontSize: 12, color: colors.text },
});
