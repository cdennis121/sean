import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { ReminderSettings } from '@/src/types/app';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function parseTime(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return {
    hour: Number.isFinite(hour) ? hour : 8,
    minute: Number.isFinite(minute) ? minute : 0,
  };
}

export function remindersSupported() {
  return Platform.OS !== 'web';
}

async function scheduleDailyNotification(title: string, body: string, time: string) {
  const { hour, minute } = parseTime(time);
  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function syncReminderSettings(settings: ReminderSettings) {
  const nextSettings: ReminderSettings = {
    ...settings,
    notificationIds: { ...settings.notificationIds },
  };

  for (const id of Object.values(settings.notificationIds)) {
    if (id) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
  }

  nextSettings.notificationIds = {};

  if (!remindersSupported()) {
    nextSettings.permissionStatus = 'unsupported';
    return nextSettings;
  }

  if (!settings.logMealsEnabled && !settings.endOfDayEnabled) {
    return nextSettings;
  }

  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') {
    nextSettings.permissionStatus = 'denied';
    return nextSettings;
  }

  nextSettings.permissionStatus = 'granted';

  if (settings.logMealsEnabled) {
    nextSettings.notificationIds.logMeals = await scheduleDailyNotification(
      'Log your meals',
      'Track what you have eaten so your targets stay honest.',
      settings.logMealsTime
    );
  }

  if (settings.endOfDayEnabled) {
    nextSettings.notificationIds.endOfDay = await scheduleDailyNotification(
      'Finish your day summary',
      'Review calories, protein, and tomorrow’s coaching note before the day closes.',
      settings.endOfDayTime
    );
  }

  return nextSettings;
}
