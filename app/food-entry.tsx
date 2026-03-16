import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Page } from '@/src/components/ui/Page';
import { TextField } from '@/src/components/ui/TextField';
import { MEAL_TYPES } from '@/src/constants/app';
import { theme } from '@/src/constants/theme';
import { getDateKey, getTimeString } from '@/src/lib/date';
import type { MealType } from '@/src/types/app';
import { useAppStore } from '@/src/store/useAppStore';

export default function FoodEntryScreen() {
  const router = useRouter();
  const { entryId, dateKey: routeDateKey } = useLocalSearchParams<{ entryId?: string; dateKey?: string }>();

  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const upsertFoodEntry = useAppStore((state) => state.upsertFoodEntry);

  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const existingEntry = profile?.foodEntries.find((item) => item.id === entryId);

  const initialDateKey = existingEntry?.dateKey ?? routeDateKey ?? getDateKey();
  const initialTime = existingEntry
    ? new Date(existingEntry.timestamp).toTimeString().slice(0, 5)
    : getTimeString();

  const [foodName, setFoodName] = useState(existingEntry?.foodName ?? '');
  const [mealType, setMealType] = useState<MealType>(existingEntry?.mealType ?? 'breakfast');
  const [calories, setCalories] = useState(`${existingEntry?.calories ?? ''}`);
  const [protein, setProtein] = useState(`${existingEntry?.protein ?? ''}`);
  const [carbs, setCarbs] = useState(`${existingEntry?.carbs ?? ''}`);
  const [fat, setFat] = useState(`${existingEntry?.fat ?? ''}`);
  const [notes, setNotes] = useState(existingEntry?.notes ?? '');
  const [dateKey, setDateKey] = useState(initialDateKey);
  const [time, setTime] = useState(initialTime);
  const [saveFavorite, setSaveFavorite] = useState(false);

  async function handleSave() {
    await upsertFoodEntry(
      {
        id: existingEntry?.id,
        foodName,
        mealType,
        calories: Number(calories) || 0,
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
        notes,
        dateKey,
        time,
      },
      { saveAsFavorite: saveFavorite && !existingEntry }
    );

    router.back();
  }

  return (
    <>
      <Stack.Screen options={{ title: existingEntry ? 'Edit food' : 'Add food' }} />
      <Page
        title={existingEntry ? 'Edit food entry' : 'Add food'}
        subtitle="Keep the log fast. Enter the numbers, save, and the dashboard updates automatically."
        action={<Button label="Save" onPress={handleSave} />}>
        <Card>
          <View style={styles.form}>
            <TextField
              label="Food name"
              value={foodName}
              onChangeText={setFoodName}
              placeholder="Chicken rice bowl"
            />

            <View style={styles.rowWrap}>
              {MEAL_TYPES.map((option) => (
                <Button
                  key={option.value}
                  compact
                  label={option.label}
                  onPress={() => setMealType(option.value)}
                  variant={mealType === option.value ? 'primary' : 'secondary'}
                />
              ))}
            </View>

            <View style={styles.twoColumn}>
              <TextField
                label="Calories"
                value={calories}
                onChangeText={setCalories}
                keyboardType="numeric"
              />
              <TextField
                label="Protein (g)"
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.twoColumn}>
              <TextField
                label="Carbs (g)"
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
              />
              <TextField label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="numeric" />
            </View>

            <View style={styles.twoColumn}>
              <TextField
                label="Date"
                value={dateKey}
                onChangeText={setDateKey}
                helper="Use YYYY-MM-DD."
              />
              <TextField label="Time" value={time} onChangeText={setTime} helper="Use HH:MM." />
            </View>

            <TextField
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              placeholder="Optional notes"
              multiline
            />

            {!existingEntry ? (
              <View style={styles.rowBetween}>
                <Text style={styles.favoriteText}>Save as favorite for quick re-entry</Text>
                <Button
                  compact
                  label={saveFavorite ? 'Yes' : 'No'}
                  variant={saveFavorite ? 'primary' : 'secondary'}
                  onPress={() => setSaveFavorite((current) => !current)}
                />
              </View>
            ) : null}
          </View>
        </Card>
      </Page>
    </>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  twoColumn: {
    gap: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  favoriteText: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
});
