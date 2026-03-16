import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { FoodEntryCard } from '@/src/components/ui/FoodEntryCard';
import { Page } from '@/src/components/ui/Page';
import { TrendChart } from '@/src/components/ui/TrendChart';
import { theme } from '@/src/constants/theme';
import { formatLongDate, getRecentDateKeys } from '@/src/lib/date';
import { calculateTotals, getEntriesForDate, progressValue } from '@/src/lib/nutrition';
import { useAppStore } from '@/src/store/useAppStore';

export default function HistoryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 980;
  const recentDays = getRecentDateKeys(14);
  const [selectedDateKey, setSelectedDateKey] = useState(recentDays[0]);
  const [search, setSearch] = useState('');

  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const createDailySummary = useAppStore((state) => state.createDailySummary);
  const duplicateFoodEntry = useAppStore((state) => state.duplicateFoodEntry);
  const deleteFoodEntry = useAppStore((state) => state.deleteFoodEntry);

  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const dayEntries = profile ? getEntriesForDate(profile.foodEntries, selectedDateKey) : [];
  const filteredEntries = dayEntries.filter((entry) =>
    entry.foodName.toLowerCase().includes(search.trim().toLowerCase())
  );
  const summary = profile?.dailySummaries.find((item) => item.dateKey === selectedDateKey);

  const trendData = useMemo(() => {
    return recentDays
      .slice(0, 7)
      .reverse()
      .map((dateKey) => {
        const entries = profile ? getEntriesForDate(profile.foodEntries, dateKey) : [];
        const totals = calculateTotals(entries);
        return {
          dateKey,
          percent: progressValue(totals.calories, profile?.targets.calories ?? 1),
          proteinHit: totals.protein >= (profile?.targets.protein ?? 0),
        };
      });
  }, [profile, recentDays]);

  const streak = useMemo(() => {
    let current = 0;
    for (const dateKey of recentDays) {
      const entries = profile ? getEntriesForDate(profile.foodEntries, dateKey) : [];
      const totals = calculateTotals(entries);
      const proteinHit = totals.protein >= (profile?.targets.protein ?? 0);
      const caloriesTight = Math.abs((profile?.targets.calories ?? 0) - totals.calories) <= 100;
      if (proteinHit && caloriesTight) {
        current += 1;
      } else {
        break;
      }
    }
    return current;
  }, [profile, recentDays]);

  return (
    <Page
      title="History"
      subtitle="Review previous days, complete summaries, and spot where your consistency is drifting."
      action={<Button label="Summary" onPress={() => createDailySummary(selectedDateKey)} />}>
      <Card>
        <Text style={styles.sectionTitle}>Pick a day</Text>
        <View style={styles.dayRow}>
          {recentDays.map((dateKey) => (
            <Button
              key={dateKey}
              compact
              label={formatLongDate(dateKey)}
              onPress={() => setSelectedDateKey(dateKey)}
              variant={selectedDateKey === dateKey ? 'primary' : 'secondary'}
            />
          ))}
        </View>
      </Card>

      <View style={[styles.grid, wide && styles.gridWide]}>
        <View style={styles.main}>
          <Card>
            <Text style={styles.sectionTitle}>Food log</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search food names"
              placeholderTextColor={theme.colors.textMuted}
              style={styles.search}
            />
            {filteredEntries.length ? (
              filteredEntries.map((entry) => (
                <FoodEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={() => router.push({ pathname: '/food-entry', params: { entryId: entry.id } })}
                  onDuplicate={() => duplicateFoodEntry(entry.id, selectedDateKey)}
                  onDelete={() => deleteFoodEntry(entry.id)}
                />
              ))
            ) : (
              <Text style={styles.sectionBody}>No matching entries for this day.</Text>
            )}
          </Card>
        </View>

        <View style={styles.side}>
          <Card>
            <Text style={styles.sectionTitle}>Summary</Text>
            {summary ? (
              <View style={styles.summaryStack}>
                <Text style={styles.summaryText}>
                  {summary.totals.calories} kcal, {summary.totals.protein}g protein
                </Text>
                <Text style={styles.summaryText}>
                  Protein goal {summary.proteinGoalHit ? 'hit' : 'missed'}.
                </Text>
                <Text style={styles.summaryNote}>{summary.coachNote}</Text>
              </View>
            ) : (
              <Text style={styles.sectionBody}>No saved summary yet for this day.</Text>
            )}
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Weekly trend</Text>
            <Text style={styles.sectionBody}>Current streak: {streak} day(s) on protein and calories.</Text>
            <View style={styles.trendWrap}>
              <TrendChart data={trendData} />
            </View>
          </Card>
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionBody: {
    marginTop: 14,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  dayRow: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  grid: {
    gap: 16,
  },
  gridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  main: {
    flex: 1.3,
  },
  side: {
    flex: 1,
    gap: 16,
  },
  search: {
    marginTop: 16,
    minHeight: 46,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 14,
    color: theme.colors.text,
  },
  summaryStack: {
    marginTop: 16,
    gap: 8,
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
