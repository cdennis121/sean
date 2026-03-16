import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/src/constants/theme';
import { formatNumber } from '@/src/lib/nutrition';
import type { AIRecommendation } from '@/src/types/app';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';

interface CoachCardProps {
  recommendation?: AIRecommendation | null;
  onRefresh?: () => void;
  loading?: boolean;
}

export function CoachCard({ recommendation, onRefresh, loading }: CoachCardProps) {
  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>AI coach</Text>
          <Text style={styles.title}>Next meal guidance</Text>
        </View>
        {onRefresh ? (
          <Button compact label={loading ? 'Refreshing...' : 'Refresh'} onPress={onRefresh} />
        ) : null}
      </View>
      <Text style={styles.message}>
        {recommendation?.message ??
          'Add food or refresh the coach to get a recommendation based on today’s numbers.'}
      </Text>
      {recommendation ? (
        <View style={styles.snapshot}>
          <Snapshot label="Calories left" value={recommendation.remaining.calories} />
          <Snapshot label="Protein left" value={recommendation.remaining.protein} suffix="g" />
          <Snapshot label="Carbs left" value={recommendation.remaining.carbs} suffix="g" />
          <Snapshot label="Fat left" value={recommendation.remaining.fat} suffix="g" />
        </View>
      ) : null}
      {recommendation ? (
        <Text style={styles.source}>
          {recommendation.source === 'openai' ? 'OpenAI recommendation' : 'Smart rule recommendation'}
        </Text>
      ) : null}
    </Card>
  );
}

function Snapshot({
  label,
  value,
  suffix = '',
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  const over = value < 0;
  return (
    <View style={styles.snapshotItem}>
      <Text style={styles.snapshotLabel}>{label}</Text>
      <Text style={[styles.snapshotValue, over && styles.over]}>
        {over ? '-' : ''}
        {formatNumber(Math.abs(value))}
        {suffix}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  heading: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    color: theme.colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  message: {
    marginTop: 16,
    color: theme.colors.text,
    fontSize: 15,
    lineHeight: 24,
  },
  snapshot: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  snapshotItem: {
    minWidth: 120,
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  },
  snapshotLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  snapshotValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'SpaceMono',
  },
  over: {
    color: theme.colors.danger,
  },
  source: {
    marginTop: 12,
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
});
