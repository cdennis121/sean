import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/src/constants/theme';
import { formatShortDate } from '@/src/lib/date';

interface TrendDatum {
  dateKey: string;
  percent: number;
  proteinHit: boolean;
}

export function TrendChart({ data }: { data: TrendDatum[] }) {
  return (
    <View style={styles.chart}>
      {data.map((point) => (
        <View key={point.dateKey} style={styles.column}>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  height: `${Math.max(8, Math.min(point.percent * 100, 100))}%`,
                  backgroundColor: point.proteinHit ? theme.colors.primary : theme.colors.accent,
                },
              ]}
            />
          </View>
          <Text style={styles.label}>{formatShortDate(point.dateKey)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    height: 180,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  barTrack: {
    width: '100%',
    maxWidth: 36,
    height: 140,
    borderRadius: theme.radius.pill,
    backgroundColor: '#E5DED0',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: theme.radius.pill,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
});
