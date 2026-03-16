import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/src/constants/theme';
import { formatNumber, getMetricStatus, progressValue } from '@/src/lib/nutrition';

interface MetricCardProps {
  label: string;
  metric: 'calories' | 'protein' | 'carbs' | 'fat';
  consumed: number;
  target: number;
}

const statusColors = {
  under: theme.colors.primary,
  'on target': theme.colors.success,
  over: theme.colors.danger,
};

export function MetricCard({ label, metric, consumed, target }: MetricCardProps) {
  const remaining = target - consumed;
  const status = getMetricStatus(metric, remaining);
  const fill = progressValue(consumed, target);

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.status, { color: statusColors[status] }]}>{status}</Text>
      </View>
      <Text style={styles.value}>
        {formatNumber(consumed)}
        <Text style={styles.target}> / {formatNumber(target)}</Text>
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.min(fill * 100, 100)}%` }]} />
      </View>
      <Text style={[styles.remaining, remaining < 0 && styles.over]}>
        {remaining >= 0 ? `${formatNumber(remaining)} left` : `${formatNumber(Math.abs(remaining))} over`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 10,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  status: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  value: {
    fontSize: 26,
    lineHeight: 28,
    color: theme.colors.text,
    fontWeight: '800',
    fontFamily: 'SpaceMono',
  },
  target: {
    color: theme.colors.textMuted,
    fontSize: 15,
    fontFamily: 'System',
    fontWeight: '600',
  },
  track: {
    height: 10,
    borderRadius: theme.radius.pill,
    backgroundColor: '#E5E0D7',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  remaining: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  over: {
    color: theme.colors.danger,
  },
});
