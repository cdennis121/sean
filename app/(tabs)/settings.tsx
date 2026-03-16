import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Page } from '@/src/components/ui/Page';
import { TextField } from '@/src/components/ui/TextField';
import { REMINDER_TIMES } from '@/src/constants/app';
import { theme } from '@/src/constants/theme';
import { useAppStore } from '@/src/store/useAppStore';

export default function SettingsScreen() {
  const sessionUserId = useAppStore((state) => state.sessionUserId);
  const profiles = useAppStore((state) => state.profiles);
  const users = useAppStore((state) => state.users);
  const updateTargets = useAppStore((state) => state.updateTargets);
  const updateReminderSettings = useAppStore((state) => state.updateReminderSettings);
  const setCoachApiKey = useAppStore((state) => state.setCoachApiKey);
  const signOut = useAppStore((state) => state.signOut);
  const openAIApiKey = useAppStore((state) => state.openAIApiKey);

  const profile = sessionUserId ? profiles[sessionUserId] : undefined;
  const user = users.find((item) => item.id === sessionUserId);

  const [calories, setCalories] = useState(`${profile?.targets.calories ?? 2300}`);
  const [protein, setProtein] = useState(`${profile?.targets.protein ?? 220}`);
  const [carbs, setCarbs] = useState(`${profile?.targets.carbs ?? 200}`);
  const [fat, setFat] = useState(`${profile?.targets.fat ?? 70}`);
  const [apiKey, setApiKey] = useState(openAIApiKey);

  useEffect(() => {
    setCalories(`${profile?.targets.calories ?? 2300}`);
    setProtein(`${profile?.targets.protein ?? 220}`);
    setCarbs(`${profile?.targets.carbs ?? 200}`);
    setFat(`${profile?.targets.fat ?? 70}`);
  }, [profile?.targets]);

  useEffect(() => {
    setApiKey(openAIApiKey);
  }, [openAIApiKey]);

  const hasApiKey = useMemo(() => Boolean(openAIApiKey.trim()), [openAIApiKey]);

  async function saveTargets() {
    await updateTargets({
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    });
  }

  return (
    <Page
      title="Settings"
      subtitle="Targets are always user-owned. Update them when your phase changes, not because the app decides to."
      action={<Button label="Sign out" variant="secondary" onPress={signOut} />}>
      <Card>
        <Text style={styles.sectionTitle}>Account</Text>
        <Text style={styles.sectionBody}>{user?.name}</Text>
        <Text style={styles.subtle}>{user?.email}</Text>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Daily targets</Text>
        <View style={styles.formGrid}>
          <TextField label="Calories" value={calories} onChangeText={setCalories} keyboardType="numeric" />
          <TextField label="Protein (g)" value={protein} onChangeText={setProtein} keyboardType="numeric" />
          <TextField label="Carbs (g)" value={carbs} onChangeText={setCarbs} keyboardType="numeric" />
          <TextField label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="numeric" />
        </View>
        <View style={styles.buttonRow}>
          <Button label="Save targets" onPress={saveTargets} />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>AI setup</Text>
        <TextField
          label="OpenAI API key"
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="sk-..."
          helper="Stored securely on device. Leave blank to use the built-in rule engine."
        />
        <View style={styles.buttonRow}>
          <Button label={hasApiKey ? 'Update key' : 'Save key'} onPress={() => setCoachApiKey(apiKey)} />
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Reminders</Text>
        <Text style={styles.reminderBody}>
          Meal reminders and end-of-day summary nudges are optional and stay under your control.
        </Text>
        <View style={styles.reminderStack}>
          <View style={styles.reminderRow}>
            <Text style={styles.reminderLabel}>Log meals reminder</Text>
            <Button
              compact
              label={profile?.reminderSettings.logMealsEnabled ? 'On' : 'Off'}
              variant={profile?.reminderSettings.logMealsEnabled ? 'primary' : 'secondary'}
              onPress={() =>
                updateReminderSettings({
                  logMealsEnabled: !profile?.reminderSettings.logMealsEnabled,
                })
              }
            />
          </View>
          <View style={styles.timeRow}>
            {REMINDER_TIMES.map((time) => (
              <Button
                key={time}
                compact
                label={time}
                variant={profile?.reminderSettings.logMealsTime === time ? 'primary' : 'secondary'}
                onPress={() => updateReminderSettings({ logMealsTime: time })}
              />
            ))}
          </View>

          <View style={styles.reminderRow}>
            <Text style={styles.reminderLabel}>End-of-day summary reminder</Text>
            <Button
              compact
              label={profile?.reminderSettings.endOfDayEnabled ? 'On' : 'Off'}
              variant={profile?.reminderSettings.endOfDayEnabled ? 'primary' : 'secondary'}
              onPress={() =>
                updateReminderSettings({
                  endOfDayEnabled: !profile?.reminderSettings.endOfDayEnabled,
                })
              }
            />
          </View>
          <View style={styles.timeRow}>
            {REMINDER_TIMES.map((time) => (
              <Button
                key={`end-${time}`}
                compact
                label={time}
                variant={profile?.reminderSettings.endOfDayTime === time ? 'primary' : 'secondary'}
                onPress={() => updateReminderSettings({ endOfDayTime: time })}
              />
            ))}
          </View>
          <Text style={styles.subtle}>
            Permission status: {profile?.reminderSettings.permissionStatus ?? 'unknown'}
          </Text>
        </View>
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
    marginTop: 10,
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  reminderBody: {
    marginTop: 10,
    color: theme.colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  subtle: {
    marginTop: 6,
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  formGrid: {
    marginTop: 18,
    gap: 14,
  },
  buttonRow: {
    marginTop: 18,
    maxWidth: 200,
  },
  reminderStack: {
    marginTop: 18,
    gap: 16,
  },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  reminderLabel: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
