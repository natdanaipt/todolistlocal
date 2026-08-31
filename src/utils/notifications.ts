import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Set default notification handler behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('task-reminders', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#6366F1',
      });
    }
    return true;
  } catch (error) {
    console.warn('Error requesting notification permissions:', error);
    return false;
  }
};

export const scheduleTaskNotification = async (
  title: string,
  body: string,
  dueDateIso?: string,
  dueTimeStr?: string
): Promise<string | undefined> => {
  if (!dueDateIso) return undefined;

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return undefined;

    const targetDate = new Date(dueDateIso);
    if (dueTimeStr) {
      const [hours, minutes] = dueTimeStr.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) {
        targetDate.setHours(hours, minutes, 0, 0);
      }
    }

    const now = new Date();
    if (targetDate.getTime() <= now.getTime()) {
      // Date/time is in the past, don't schedule notification
      return undefined;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ Task Reminder: ${title}`,
        body: body || 'You have a task due soon!',
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: { dueDate: dueDateIso },
      },
      trigger: {
        date: targetDate,
        channelId: 'task-reminders',
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Failed to schedule notification:', error);
    return undefined;
  }
};

export const cancelTaskNotification = async (notificationId?: string): Promise<void> => {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('Failed to cancel notification:', error);
  }
};
