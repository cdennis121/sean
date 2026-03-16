import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { FoodEntryCard } from '@/src/components/ui/FoodEntryCard';
import { Page } from '@/src/components/ui/Page';
import { theme } from '@/src/constants/theme';
import { getDateKey } from '@/src/lib/date';
import { getEntriesForDate } from '@/src/lib/nutrition';
import { useAppStore } from '@/src/store/useAppStore';

export default function LogFoodScreen() {
  const router = useRouter();
  const [selectedDateKey] = useState(getDateKey());

  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const quickAddFavorite = useAppStore((state) => state.quickAddFavorite);
  const applyMealTemplate = useAppStore((state) => state.applyMealTemplate);
  const duplicateFoodEntry = useAppStore((state) => state.duplicateFoodEntry);
  const deleteFoodEntry = useAppStore((state) => state.deleteFoodEntry);

  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const entries = profile ? getEntriesForDate(profile.foodEntries, selectedDateKey) : [];

  return (
    <Page
      title="Log food"
      subtitle="Keep logging friction low. Add from scratch, save fast favorites, or drop in a full meal template."
      action={
        <Button
          label="Add food"
          onPress={() => router.push({ pathname: '/food-entry', params: { dateKey: selectedDateKey } })}
        />
      }>
      <Card>
        <Text style={styles.sectionTitle}>Favorite foods</Text>
        <Text style={styles.sectionBody}>Quick re-entry for meals you repeat often.</Text>
        <View style={styles.quickGrid}>
          {profile?.favoriteFoods.map((favorite) => (
            <View key={favorite.id} style={styles.quickCard}>
              <Text style={styles.quickName}>{favorite.name}</Text>
              <Text style={styles.quickMeta}>
                {favorite.protein}P / {favorite.carbs}C / {favorite.fat}F
              </Text>
              <Button
                compact
                label="Quick add"
                onPress={() => quickAddFavorite(favorite.id, selectedDateKey)}
              />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Meal templates</Text>
        <Text style={styles.sectionBody}>Use a saved template when you know the structure already.</Text>
        <View style={styles.quickGrid}>
          {profile?.mealTemplates.map((template) => (
            <View key={template.id} style={styles.quickCard}>
              <Text style={styles.quickName}>{template.name}</Text>
              <Text style={styles.quickMeta}>{template.items.length} items</Text>
              <Button
                compact
                label="Add template"
                variant="secondary"
                onPress={() => applyMealTemplate(template.id, selectedDateKey)}
              />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Today’s log</Text>
        {entries.length ? (
          entries.map((entry) => (
            <FoodEntryCard
              key={entry.id}
              entry={entry}
              onEdit={() => router.push({ pathname: '/food-entry', params: { entryId: entry.id } })}
              onDuplicate={() => duplicateFoodEntry(entry.id, selectedDateKey)}
              onDelete={() => deleteFoodEntry(entry.id)}
            />
          ))
        ) : (
          <Text style={styles.sectionBody}>Nothing logged yet today.</Text>
        )}
      </Card>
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
    marginTop: 6,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  quickGrid: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickCard: {
    minWidth: 180,
    flex: 1,
    padding: 14,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    gap: 10,
  },
  quickName: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  quickMeta: {
    color: theme.colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
});
