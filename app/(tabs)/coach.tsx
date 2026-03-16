import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { CoachCard } from '@/src/components/ui/CoachCard';
import { Page } from '@/src/components/ui/Page';
import { theme } from '@/src/constants/theme';
import { getDateKey } from '@/src/lib/date';
import { calculateTotals, getEntriesForDate } from '@/src/lib/nutrition';
import { useAppStore } from '@/src/store/useAppStore';

export default function CoachScreen() {
  const refreshCoachRecommendation = useAppStore((state) => state.refreshCoachRecommendation);
  const isCoachLoading = useAppStore((state) => state.isCoachLoading);
  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const openAIApiKey = useAppStore((state) => state.openAIApiKey);

  const today = getDateKey();
  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const todaysEntries = profile ? getEntriesForDate(profile.foodEntries, today) : [];
  const totals = calculateTotals(todaysEntries);
  const recommendation = profile?.aiRecommendations.find((item) => item.dateKey === today);
  const recentRecommendations = profile?.aiRecommendations.slice(0, 5) ?? [];

  return (
    <Page
      title="AI coach"
      subtitle="Short, practical recommendations built from today’s actual log and remaining targets."
      action={<Button label="Refresh coach" onPress={() => refreshCoachRecommendation(today)} />}>
      <CoachCard
        recommendation={recommendation}
        loading={isCoachLoading}
        onRefresh={() => refreshCoachRecommendation(today)}
      />

      <Card>
        <Text style={styles.sectionTitle}>Today’s intake snapshot</Text>
        <View style={styles.snapshotRow}>
          <Snapshot label="Calories" value={`${totals.calories} / ${profile?.targets.calories ?? 0}`} />
          <Snapshot label="Protein" value={`${totals.protein} / ${profile?.targets.protein ?? 0}g`} />
          <Snapshot label="Carbs" value={`${totals.carbs} / ${profile?.targets.carbs ?? 0}g`} />
          <Snapshot label="Fat" value={`${totals.fat} / ${profile?.targets.fat ?? 0}g`} />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Coach setup</Text>
        <Text style={styles.sectionBody}>
          {openAIApiKey
            ? 'Live OpenAI coaching is enabled. If the API call fails, the app falls back to rule-based guidance automatically.'
            : 'No OpenAI API key saved yet. The app is using the built-in smart recommendation engine until you add a key in Settings.'}
        </Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Recent recommendations</Text>
        <View style={styles.recentList}>
          {recentRecommendations.map((item) => (
            <View key={item.id} style={styles.recentItem}>
              <Text style={styles.recentDate}>{item.dateKey}</Text>
              <Text style={styles.recentMessage}>{item.message}</Text>
            </View>
          ))}
        </View>
      </Card>
    </Page>
  );
}

function Snapshot({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.snapshotCard}>
      <Text style={styles.snapshotLabel}>{label}</Text>
      <Text style={styles.snapshotValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionBody: {
    marginTop: 12,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  snapshotRow: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  snapshotCard: {
    minWidth: 150,
    flex: 1,
    padding: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    gap: 6,
  },
  snapshotLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  snapshotValue: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'SpaceMono',
  },
  recentList: {
    marginTop: 16,
    gap: 12,
  },
  recentItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7D8',
    gap: 4,
  },
  recentDate: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  recentMessage: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
});
