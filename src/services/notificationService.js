import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { parseDateString } from '../utils/warranty';

const CHANNEL_ID = 'warranty-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Warranty Reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
  } catch {
    // Ignore notification channel setup errors in Expo Go
  }
}

export async function requestNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function cancelProductNotifications(notificationIds) {
  if (!Array.isArray(notificationIds) || notificationIds.length === 0) return;
  for (const id of notificationIds) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Ignore already fired or missing notification IDs
    }
  }
}

export async function scheduleWarrantyNotifications(product, settings) {
  await cancelProductNotifications(product.notification_ids);

  if (!settings?.notificationsEnabled || !product.warranty_expiry_date) {
    return [];
  }

  const expiry = parseDateString(product.warranty_expiry_date);
  if (!expiry) return [];

  const granted = await requestNotificationPermission();
  if (!granted) return [];

  const offsets = [];
  if (settings.remind30Days) offsets.push(30);
  if (settings.remind7Days) offsets.push(7);
  if (settings.remind1Day) offsets.push(1);

  const scheduledIds = [];
  for (const daysBefore of offsets) {
    const triggerDate = new Date(
      expiry.getFullYear(),
      expiry.getMonth(),
      expiry.getDate() - daysBefore,
      9,
      0,
      0
    );

    if (triggerDate.getTime() <= Date.now()) continue;

    const dayLabel = daysBefore === 1 ? '1 day' : `${daysBefore} days`;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Warranty Expiring Soon',
        body: `${product.name} warranty expires in ${dayLabel}.`,
        data: { productId: product.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: CHANNEL_ID,
      },
    });
    scheduledIds.push(id);
  }

  return scheduledIds;
}
