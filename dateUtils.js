// src/utils/dateUtils.js
import moment from 'moment-hijri';

/**
 * Format a Date to HH:MM (12h Arabic format)
 */
export function formatTime(date) {
  if (!date) return '--:--';
  const d = new Date(date);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const period = h >= 12 ? 'م' : 'ص';
  h = h % 12 || 12;
  return `${h}:${m} ${period}`;
}

/**
 * Convert Gregorian Date to Hijri string (Arabic)
 */
export function toHijri(date) {
  return moment(date).format('iD iMMMM iYYYY هـ');
}

/**
 * Get time remaining until a Date
 */
export function timeUntil(date) {
  const diff = new Date(date) - new Date();
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}س ${m}د` : `${m} دقيقة`;
}
