// src/screens/SettingsScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, Switch, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import Sound from 'react-native-sound';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useApp }    from '../context/AppContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const PRAYERS_WITH_AUDIO = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Sallu'];
const PRAYER_AR = { Fajr:'الفجر', Dhuhr:'الظهر', Asr:'العصر', Maghrib:'المغرب', Isha:'العشاء', Sallu:'تذكير الصلاة' };
const SALLU_OPTS = [10, 15, 30, 60];

export default function SettingsScreen() {
  const { state, dispatch } = useApp();
  const [playingPrayer, setPlayingPrayer] = useState(null);
  const soundRef = React.useRef(null);

  // ── Pick audio file ──────────────────────────────────────────────────────
  const pickAudio = async (prayer) => {
    try {
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.audio],
      });
      dispatch({ type: 'SET_AUDIO', payload: { [prayer]: { uri: res.uri, name: res.name } } });
    } catch (e) {
      if (!DocumentPicker.isCancel(e)) Alert.alert('خطأ', 'تعذّر اختيار الملف');
    }
  };

  // ── Play / Stop preview ──────────────────────────────────────────────────
  const playAudio = (prayer) => {
    const file = state.audioFiles[prayer];
    if (!file?.uri) { Alert.alert('لم يُختر ملف صوتي بعد'); return; }
    if (playingPrayer === prayer) {
      soundRef.current?.stop(); soundRef.current?.release();
      setPlayingPrayer(null); return;
    }
    soundRef.current?.stop(); soundRef.current?.release();
    const s = new Sound(file.uri, '', (err) => {
      if (!err) { s.play(() => setPlayingPrayer(null)); setPlayingPrayer(prayer); }
    });
    soundRef.current = s;
  };

  // ── Section header ────────────────────────────────────────────────────────
  const Section = ({ title }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* ── Location ── */}
      <Section title="الموقع الجغرافي" />
      <View style={styles.row}>
        <Text style={styles.label}>تحديد الموقع تلقائياً</Text>
        <Switch
          value={state.autoLocation}
          onValueChange={v => dispatch({ type: 'SET', payload: { autoLocation: v } })}
          trackColor={{ false: COLORS.navyBorder, true: COLORS.gold }}
          thumbColor={COLORS.white}
        />
      </View>
      {!state.autoLocation && (
        <View style={styles.row}>
          <Text style={styles.label}>المدينة: {state.cityName}</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>تغيير ✏️</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── Alarm Toggles ── */}
      <Section title="تفعيل الأذان" />
      {Object.entries(state.alarmToggles).map(([prayer, on]) => (
        <View key={prayer} style={styles.row}>
          <Text style={styles.label}>{PRAYER_AR[prayer] || prayer}</Text>
          <Switch
            value={on}
            onValueChange={() => dispatch({ type: 'TOGGLE_ALARM', prayer })}
            trackColor={{ false: COLORS.navyBorder, true: COLORS.gold }}
            thumbColor={COLORS.white}
          />
        </View>
      ))}

      {/* ── Sallu Reminders ── */}
      <Section title="تذكير 'صلّوا' قبل الأذان" />
      <View style={styles.chipRow}>
        {SALLU_OPTS.map(m => {
          const active = state.salluMinutes.includes(m);
          return (
            <TouchableOpacity
              key={m}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => dispatch({ type: 'TOGGLE_SALLU', minutes: m })}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{m} دقيقة</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Audio Files ── */}
      <Section title="ملفات الأذان والتذكير" />
      {PRAYERS_WITH_AUDIO.map(prayer => {
        const file = state.audioFiles[prayer];
        const isPlaying = playingPrayer === prayer;
        return (
          <View key={prayer} style={styles.audioRow}>
            <View style={styles.audioInfo}>
              <Text style={styles.label}>{PRAYER_AR[prayer]}</Text>
              <Text style={styles.fileName} numberOfLines={1}>
                {file?.name || 'لم يُختر ملف'}
              </Text>
            </View>
            <View style={styles.audioBtns}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => playAudio(prayer)}>
                <Icon name={isPlaying ? 'stop-circle' : 'play-circle'} size={28} color={isPlaying ? COLORS.danger : COLORS.active} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => pickAudio(prayer)}>
                <Icon name="folder-music" size={26} color={COLORS.gold} />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {/* ── Calculation Method ── */}
      <Section title="طريقة الحساب" />
      <View style={styles.row}>
        <Text style={styles.label}>الهيئة المصرية العامة للمساحة</Text>
        <Icon name="check-circle" size={22} color={COLORS.active} />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.navyDark },
  section:      { paddingHorizontal: SPACING.md, paddingTop: SPACING.lg, paddingBottom: SPACING.xs },
  sectionTitle: { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 },
  row:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, backgroundColor: COLORS.navyMid, marginHorizontal: SPACING.md, marginBottom: 2, borderRadius: RADIUS.sm },
  label:        { color: COLORS.white, fontFamily: FONTS.arabic, fontSize: 16 },
  editBtn:      { padding: SPACING.xs },
  editBtnText:  { color: COLORS.gold, fontFamily: FONTS.arabic },
  chipRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  chip:         { paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs, borderRadius: RADIUS.full, backgroundColor: COLORS.navyMid, borderWidth: 1, borderColor: COLORS.navyBorder },
  chipActive:   { borderColor: COLORS.gold, backgroundColor: COLORS.navyLight },
  chipText:     { color: COLORS.silver, fontFamily: FONTS.arabic },
  chipTextActive:{ color: COLORS.gold },
  audioRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.navyMid, marginHorizontal: SPACING.md, marginBottom: 2, borderRadius: RADIUS.sm },
  audioInfo:    { flex: 1 },
  fileName:     { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 12, maxWidth: 180 },
  audioBtns:    { flexDirection: 'row', gap: SPACING.xs },
  iconBtn:      { padding: SPACING.xs },
});
