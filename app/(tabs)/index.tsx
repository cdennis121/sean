import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { CoachCard } from '@/src/components/ui/CoachCard';
import { FoodEntryCard } from '@/src/components/ui/FoodEntryCard';
import { MetricCard } from '@/src/components/ui/MetricCard';
import { Page } from '@/src/components/ui/Page';
import { TrendChart } from '@/src/components/ui/TrendChart';
import { theme } from '@/src/constants/theme';
import { formatLongDate, getDateKey, getRecentDateKeys } from '@/src/lib/date';
import { calculateTotals, getEntriesForDate, progressValue } from '@/src/lib/nutrition';
import { useAppStore } from '@/src/store/useAppStore';

export default function DashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 980;

  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const users = useAppStore((state) => state.users);
  const refreshCoachRecommendation = useAppStore((state) => state.refreshCoachRecommendation);
  const createDailySummary = useAppStore((state) => state.createDailySummary);
  const duplicateFoodEntry = useAppStore((state) => state.duplicateFoodEntry);
  const deleteFoodEntry = useAppStore((state) => state.deleteFoodEntry);
  const isCoachLoading = useAppStore((state) => state.isCoachLoading);

  const today = getDateKey();
  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const user = users.find((item) => item.id === sessionUserId);
  const todaysEntries = profile ? getEntriesForDate(profile.foodEntries, today) : [];
  const totals = calculateTotals(todaysEntries);
  const recommendation = profile?.aiRecommendations.find((item) => item.dateKey === today);
  const todaySummary = profile?.dailySummaries.find((item) => item.dateKey === today);

  const trendData = useMemo(() => {
    return getRecentDateKeys(7)
      .slice()
      .reverse()
      .map((dateKey) => {
        const entries = profile ? getEntriesForDate(profile.foodEntries, dateKey) : [];
        const dailyTotals = calculateTotals(entries);
        return {
          dateKey,
          percent: progressValue(dailyTotals.calories, profile?.targets.calories ?? 1),
          proteinHit: dailyTotals.protein >= (profile?.targets.protein ?? 0),
        };
      });
  }, [profile]);

  return (
    <Page
      title={`Today, ${user?.name ?? 'coach'}`}
      subtitle="Track intake, compare it to your personal targets, and get a clear next-meal recommendation."
      action={<Button label="Add food" onPress={() => router.push('/food-entry')} />}>
      <LinearGradient
        colors={['#F7E1D2', '#EAF4EF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.heroEyebrow}>{formatLongDate(today)}</Text>
          <Text style={styles.heroTitle}>Target summary</Text>
          <Text style={styles.heroBody}>
            Working from your own numbers, not fixed defaults. Adjust them any time in Settings.
          </Text>
        </View>
        <View style={styles.heroTargets}>
          <TargetPill label="Calories" value={`${profile?.targets.calories ?? 0}`} />
          <TargetPill label="Protein" value={`${profile?.targets.protein ?? 0}g`} />
          <TargetPill label="Carbs" value={`${profile?.targets.carbs ?? 0}g`} />
          <TargetPill label="Fat" value={`${profile?.targets.fat ?? 0}g`} />
        </View>
      </LinearGradient>

      <Card>
        <Text style={styles.sectionTitle}>Calories and macros</Text>
        <View style={styles.metricGrid}>
          <MetricCard
            label="Calories"
            metric="calories"
            consumed={totals.calories}
            target={profile?.targets.calories ?? 0}
          />
          <MetricCard
            label="Protein"
            metric="protein"
            consumed={totals.protein}
            target={profile?.targets.protein ?? 0}
          />
          <MetricCard
            label="Carbs"
            metric="carbs"
            consumed={totals.carbs}
            target={profile?.targets.carbs ?? 0}
          />
          <MetricCard
            label="Fat"
            metric="fat"
            consumed={totals.fat}
            target={profile?.targets.fat ?? 0}
          />
        </View>
      </Card>

      <View style={[styles.contentGrid, wide && styles.contentGridWide]}>
        <View style={styles.mainColumn}>
          <Card>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Daily food log</Text>
              <Button label="Add food" compact onPress={() => router.push('/food-entry')} />
            </View>
            {todaysEntries.length ? (
              todaysEntries.map((entry) => (
                <FoodEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={() => router.push({ pathname: '/food-entry', params: { entryId: entry.id } })}
                  onDuplicate={() => duplicateFoodEntry(entry.id, today)}
                  onDelete={() => deleteFoodEntry(entry.id)}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>
                No meals logged yet. Start with breakfast, your post-workout meal, or whatever you just ate.
              </Text>
            )}
          </Card>

          <Card>
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.sectionTitle}>Daily summary</Text>
                <Text style={styles.sectionBody}>
                  Close the day when you are done eating and save tomorrow’s coaching note.
                </Text>
              </View>
              <Button
                label={todaySummary ? 'Refresh summary' : 'Complete day'}
                compact
                onPress={() => createDailySummary(today)}
              />
            </View>
            {todaySummary ? (
              <View style={styles.summaryBox}>
                <Text style={styles.summaryText}>
                  Total intake: {todaySummary.totals.calories} kcal, {todaySummary.totals.protein}g protein,{' '}
                  {todaySummary.totals.carbs}g carbs, {todaySummary.totals.fat}g fat.
                </Text>
                <Text style={styles.summaryText}>
                  Protein goal {todaySummary.proteinGoalHit ? 'hit' : 'missed'}.
                </Text>
                <Text style={styles.summaryNote}>Tomorrow: {todaySummary.coachNote}</Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>No summary yet for today.</Text>
            )}
          </Card>
        </View>

        <View style={styles.sideColumn}>
          <CoachCard
            recommendation={recommendation}
            loading={isCoachLoading}
            onRefresh={() => refreshCoachRecommendation(today)}
          />
          <Card>
            <Text style={styles.sectionTitle}>7-day consistency</Text>
            <Text style={styles.sectionBody}>
              Green bars mean protein target hit. Height reflects calorie intake relative to target.
            </Text>
            <View style={styles.trendWrap}>
              <TrendChart data={trendData} />
            </View>
          </Card>
        </View>
      </View>
    </Page>
  );
}

function TargetPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.targetPill}>
      <Text style={styles.targetLabel}>{label}</Text>
      <Text style={styles.targetValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: theme.radius.lg,
    padding: theme.spacing.xl,
    gap: 20,
  },
  heroText: {
    gap: 6,
  },
  heroEyebrow: {
    color: theme.colors.accent,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: theme.colors.text,
    fontSize: 30,
    fontWeight: '800',
  },
  heroBody: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 620,
  },
  heroTargets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  targetPill: {
    minWidth: 120,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  targetLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  targetValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    fontFamily: 'SpaceMono',
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionBody: {
    marginTop: 6,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  metricGrid: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  contentGrid: {
    gap: 16,
  },
  contentGridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mainColumn: {
    flex: 1.45,
    gap: 16,
  },
  sideColumn: {
    flex: 1,
    gap: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    marginTop: 16,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  summaryBox: {
    marginTop: 16,
    gap: 8,
    padding: 16,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  },
  summaryText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
  summaryNote: {
    color: theme.colors.primary,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
  },
  trendWrap: {
    marginTop: 18,
  },
});
