import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/src/constants/theme';
import { formatEntryDateTime } from '@/src/lib/date';
import { formatNumber } from '@/src/lib/nutrition';
import type { FoodEntry } from '@/src/types/app';

import { Button } from '@/src/components/ui/Button';

interface FoodEntryCardProps {
  entry: FoodEntry;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

export function FoodEntryCard({ entry, onEdit, onDuplicate, onDelete }: FoodEntryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <Text style={styles.name}>{entry.foodName}</Text>
          <Text style={styles.meta}>
            {entry.mealType} · {formatEntryDateTime(entry.timestamp)}
          </Text>
        </View>
        <Text style={styles.calories}>{formatNumber(entry.calories)} kcal</Text>
      </View>
      <View style={styles.macros}>
        <MacroChip label="P" value={`${formatNumber(entry.protein)}g`} />
        <MacroChip label="C" value={`${formatNumber(entry.carbs)}g`} />
        <MacroChip label="F" value={`${formatNumber(entry.fat)}g`} />
      </View>
      {entry.notes ? <Text style={styles.notes}>{entry.notes}</Text> : null}
      {(onEdit || onDuplicate || onDelete) && (
        <View style={styles.actions}>
          {onEdit ? <Button compact label="Edit" variant="secondary" onPress={onEdit} /> : null}
          {onDuplicate ? (
            <Button compact label="Duplicate" variant="ghost" onPress={onDuplicate} />
          ) : null}
          {onDelete ? <Button compact label="Delete" variant="danger" onPress={onDelete} /> : null}
        </View>
      )}
    </View>
  );
}

function MacroChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EFE7D8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  heading: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  meta: {
    fontSize: 13,
    color: theme.colors.textMuted,
    textTransform: 'capitalize',
  },
  calories: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.text,
    fontFamily: 'SpaceMono',
  },
  macros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted,
  },
  chipLabel: {
    color: theme.colors.textMuted,
    fontWeight: '800',
    fontSize: 12,
  },
  chipValue: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 13,
  },
  notes: {
    color: theme.colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
