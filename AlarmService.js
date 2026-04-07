// src/services/AlarmService.js
/**
 * AlarmService.js
 * Schedules Azan + Sallu reminders using react-native-foreground-service
 * and react-native-push-notification for exact alarm triggers.
 */

import PushNotification, { Importance } from 'react-native-push-notification';
import VIForegroundService            from '@voximplant/react-native-foreground-service';
import Sound                          from 'react-native-sound';

// ── One-time setup (call from App.js) ────────────────────────────────────────
export function initAlarms() {
  PushNotification.configure({
    onNotification: (notification) => {
      if (notification.userInteraction) return;
      playAdhan(notification.data?.audioUri);
    },
    requestPermissions: true,
  });

  PushNotification.createChannel(
    {
      channelId:   'azan-channel',
      channelName: 'أوقات الصلاة',
      channelDescription: 'أذان وتذكير الصلاة',
      importance:  Importance.HIGH,
      vibrate:     true,
      soundName:   'default',
    },
    () => {}
  );
}

// ── Schedule all alarms for today ────────────────────────────────────────────
export function scheduleAllAlarms(prayerTimes, toggles, salluMinutes, audioFiles) {
  // Cancel previous alarms
  PushNotification.cancelAllLocalNotifications();

  const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const PRAYER_AR = { Fajr:'الفجر', Dhuhr:'الظهر', Asr:'العصر', Maghrib:'المغرب', Isha:'العشاء' };

  PRAYERS.forEach((prayer) => {
    const time = prayerTimes[prayer];
    if (!time || !toggles[prayer]) return;

    const audioUri = audioFiles[prayer]?.uri || null;

    // ── Main Azan notification ──────────────────────────────────────────────
    if (new Date(time) > new Date()) {
      PushNotification.localNotificationSchedule({
        channelId:   'azan-channel',
        id:          hashId(prayer),
        title:       `حان وقت ${PRAYER_AR[prayer]}`,
        message:     'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ',
        date:        new Date(time),
        allowWhileIdle: true,
        importance:  'high',
        priority:    'high',
        vibrate:     true,
        userInfo:    { audioUri, type: 'azan', prayer },
      });
    }

    // ── Sallu reminders ─────────────────────────────────────────────────────
    salluMinutes.forEach((mins) => {
      const reminderTime = new Date(time.getTime() - mins * 60 * 1000);
      if (reminderTime <= new Date()) return;

      const salluAudio = audioFiles['Sallu']?.uri || null;

      PushNotification.localNotificationSchedule({
        channelId:   'azan-channel',
        id:          hashId(`${prayer}_sallu_${mins}`),
        title:       `صلّوا على النبي ﷺ`,
        message:     `${PRAYER_AR[prayer]} بعد ${mins} دقيقة`,
        date:        reminderTime,
        allowWhileIdle: true,
        importance:  'high',
        priority:    'high',
        vibrate:     true,
        userInfo:    { audioUri: salluAudio, type: 'sallu', prayer, mins },
      });
    });
  });
}

// ── Play adhan audio via foreground service ───────────────────────────────────
export async function playAdhan(audioUri) {
  try {
    // Start foreground service to keep audio alive when screen is off
    await VIForegroundService.getInstance().startService({
      channelId:   'azan-channel',
      id:          999,
      title:       'يُشغَّل الأذان',
      text:        'جارٍ تشغيل الأذان...',
      icon:        'ic_notification',
    });

    if (audioUri) {
      const s = new Sound(audioUri, '', (err) => {
        if (!err) {
          s.play(() => {
            s.release();
            VIForegroundService.getInstance().stopService();
          });
        } else {
          VIForegroundService.getInstance().stopService();
        }
      });
    } else {
      // Fallback: use default notification sound
      setTimeout(() => VIForegroundService.getInstance().stopService(), 5000);
    }
  } catch (e) {
    console.warn('AlarmService error:', e);
  }
}

// ── Utility ──────────────────────────────────────────────────────────────────
function hashId(str) {
  let h = 0;
  for (const c of str) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return Math.abs(h) % 100000;
}
