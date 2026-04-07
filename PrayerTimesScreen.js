// src/screens/PrayerTimesScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Modal, TextInput, RefreshControl,
} from 'react-native';
import { adhan } from 'adhan';
import GetLocation from 'react-native-get-location';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import moment from 'moment-hijri';

import { useApp }    from '../context/AppContext';
import { scheduleAllAlarms } from '../services/AlarmService';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';
import { toHijri, formatTime } from '../utils/dateUtils';

const PRAYER_NAMES = {
  Fajr:    { ar: 'الفجر',    icon: 'weather-night', color: '#5C7AEA' },
  Sunrise: { ar: 'الشروق',   icon: 'weather-sunset-up', color: '#E8A838' },
  Dhuhr:   { ar: 'الظهر',    icon: 'weather-sunny', color: '#E8C838' },
  Asr:     { ar: 'العصر',    icon: 'weather-partly-cloudy', color: '#E88C38' },
  Maghrib: { ar: 'المغرب',   icon: 'weather-sunset-down', color: '#E85C38' },
  Isha:    { ar: 'العشاء',   icon: 'moon-waning-crescent', color: '#7C5CEA' },
};

export default function PrayerTimesScreen() {
  const { state, dispatch } = useApp();
  const [times, setTimes] = useState({});
  const [nextPrayer, setNextPrayer] = useState(null);
  const [hijriDate, setHijriDate] = useState('');
  const [editModal, setEditModal] = useState(null); // { prayer, currentTime }
  const [editValue, setEditValue] = useState('');
  const [editHijri, setEditHijri] = useState(false);
  const [editHijriVal, setEditHijriVal] = useState('');
  const [loading, setLoading] = useState(false);

  const calculatePrayers = useCallback((lat, lng) => {
    const coords = new adhan.Coordinates(lat, lng);
    const params  = adhan.CalculationMethod.Egyptian();
    params.madhab = adhan.Madhab.Shafi;
    const date    = new Date();
    const pt      = new adhan.PrayerTimes(coords, date, params);

    const result = {
      Fajr:    pt.fajr,
      Sunrise: pt.sunrise,
      Dhuhr:   pt.dhuhr,
      Asr:     pt.asr,
      Maghrib: pt.maghrib,
      Isha:    pt.isha,
    };
    // Apply manual overrides
    Object.entries(state.manualOverrides).forEach(([k, v]) => {
      if (v && result[k]) {
        const [h, m] = v.split(':').map(Number);
        const d = new Date(result[k]);
        d.setHours(h, m, 0, 0);
        result[k] = d;
      }
    });
    setTimes(result);
    dispatch({ type: 'SET', payload: { prayerTimes: result } });
    scheduleAllAlarms(result, state.alarmToggles, state.salluMinutes, state.audioFiles);

    // Next prayer
    const now = new Date();
    const upcoming = Object.entries(result).find(([, t]) => t > now);
    setNextPrayer(upcoming ? upcoming[0] : null);
  }, [state.manualOverrides, state.alarmToggles, state.salluMinutes, state.audioFiles]);

  const fetchLocation = useCallback(async () => {
    setLoading(true);
    try {
      if (state.autoLocation) {
        const loc = await GetLocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
        dispatch({ type: 'SET', payload: { latitude: loc.latitude, longitude: loc.longitude } });
        calculatePrayers(loc.latitude, loc.longitude);
      } else {
        calculatePrayers(state.latitude, state.longitude);
      }
    } catch {
      calculatePrayers(state.latitude, state.longitude);
    }
    setLoading(false);
  }, [state.autoLocation, state.latitude, state.longitude, calculatePrayers]);

  useEffect(() => {
    fetchLocation();
    const h = state.hijriOverride || toHijri(new Date());
    setHijriDate(h);
  }, []);

  const openEdit = (prayer) => {
    const current = times[prayer];
    setEditValue(state.manualOverrides[prayer] || formatTime(current));
    setEditModal(prayer);
  };

  const saveEdit = () => {
    dispatch({ type: 'SET_OVERRIDE', payload: { [editModal]: editValue } });
    setEditModal(null);
    setTimeout(fetchLocation, 100);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchLocation} tintColor={COLORS.gold} />}
    >
      {/* ── Date Header ── */}
      <View style={styles.dateCard}>
        <Text style={styles.cityText}>
          <Icon name="map-marker" size={14} color={COLORS.gold} /> {state.cityName}
        </Text>
        <Text style={styles.miladDate}>{moment().format('D MMMM YYYY')}</Text>
        <TouchableOpacity onPress={() => { setEditHijriVal(hijriDate); setEditHijri(true); }}>
          <Text style={styles.hijriDate}>{hijriDate} ✏️</Text>
        </TouchableOpacity>
      </View>

      {/* ── Prayer Cards ── */}
      {Object.entries(PRAYER_NAMES).map(([key, meta]) => {
        const isNext     = key === nextPrayer;
        const hasOverride = !!state.manualOverrides[key];
        return (
          <TouchableOpacity
            key={key}
            style={[styles.prayerCard, isNext && styles.prayerCardActive]}
            onLongPress={() => openEdit(key)}
            activeOpacity={0.8}
          >
            <View style={styles.prayerLeft}>
              <Icon name={meta.icon} size={26} color={isNext ? COLORS.gold : meta.color} />
              <Text style={[styles.prayerName, isNext && styles.prayerNameActive]}>
                {meta.ar}
              </Text>
              {hasOverride && <Icon name="pencil-circle" size={13} color={COLORS.goldDim} />}
            </View>
            <View style={styles.prayerRight}>
              <Text style={[styles.prayerTime, isNext && styles.prayerTimeActive]}>
                {times[key] ? formatTime(times[key]) : '--:--'}
              </Text>
              {isNext && <Text style={styles.nextLabel}>التالية ▶</Text>}
            </View>
          </TouchableOpacity>
        );
      })}

      <Text style={styles.hint}>اضغط مطولاً على صلاة لتعديل وقتها يدوياً</Text>

      {/* ── Edit Time Modal ── */}
      <Modal visible={!!editModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تعديل وقت {editModal && PRAYER_NAMES[editModal]?.ar}</Text>
            <TextInput
              style={styles.modalInput}
              value={editValue}
              onChangeText={setEditValue}
              placeholder="HH:MM"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setEditModal(null)}>
                <Text style={styles.btnText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={saveEdit}>
                <Text style={styles.btnText}>حفظ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Edit Hijri Modal ── */}
      <Modal visible={editHijri} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تعديل التاريخ الهجري</Text>
            <TextInput
              style={styles.modalInput}
              value={editHijriVal}
              onChangeText={setEditHijriVal}
              placeholderTextColor={COLORS.textMuted}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => setEditHijri(false)}>
                <Text style={styles.btnText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={() => {
                setHijriDate(editHijriVal);
                dispatch({ type: 'SET', payload: { hijriOverride: editHijriVal } });
                setEditHijri(false);
              }}>
                <Text style={styles.btnText}>حفظ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: COLORS.navyDark },
  dateCard:           { margin: SPACING.md, padding: SPACING.md, backgroundColor: COLORS.navyMid, borderRadius: RADIUS.lg, alignItems: 'center', borderWidth: 1, borderColor: COLORS.gold + '30' },
  cityText:           { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 13 },
  miladDate:          { color: COLORS.white, fontFamily: FONTS.arabicBold, fontSize: 17, marginTop: 4 },
  hijriDate:          { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 18, marginTop: 2 },
  prayerCard:         { marginHorizontal: SPACING.md, marginBottom: SPACING.sm, backgroundColor: COLORS.navyMid, borderRadius: RADIUS.md, padding: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: COLORS.navyBorder },
  prayerCardActive:   { borderColor: COLORS.gold, backgroundColor: COLORS.navyLight },
  prayerLeft:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  prayerName:         { color: COLORS.white, fontFamily: FONTS.arabicBold, fontSize: 17, marginLeft: SPACING.sm },
  prayerNameActive:   { color: COLORS.gold },
  prayerRight:        { alignItems: 'flex-end' },
  prayerTime:         { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 20 },
  prayerTimeActive:   { color: COLORS.gold },
  nextLabel:          { color: COLORS.active, fontSize: 11, fontFamily: FONTS.arabic },
  hint:               { textAlign: 'center', color: COLORS.textMuted, fontFamily: FONTS.arabic, fontSize: 12, marginVertical: SPACING.md },
  modalOverlay:       { flex: 1, backgroundColor: '#000000BB', justifyContent: 'center', alignItems: 'center' },
  modalCard:          { backgroundColor: COLORS.navyMid, borderRadius: RADIUS.lg, padding: SPACING.lg, width: '80%', borderWidth: 1, borderColor: COLORS.gold + '50' },
  modalTitle:         { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 18, textAlign: 'center', marginBottom: SPACING.md },
  modalInput:         { backgroundColor: COLORS.navyDark, color: COLORS.white, fontFamily: FONTS.arabic, fontSize: 20, borderRadius: RADIUS.sm, padding: SPACING.sm, textAlign: 'center', borderWidth: 1, borderColor: COLORS.navyBorder },
  modalBtns:          { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  btnCancel:          { flex: 1, padding: SPACING.sm, backgroundColor: COLORS.navyBorder, borderRadius: RADIUS.sm, alignItems: 'center' },
  btnSave:            { flex: 1, padding: SPACING.sm, backgroundColor: COLORS.gold, borderRadius: RADIUS.sm, alignItems: 'center' },
  btnText:            { color: COLORS.white, fontFamily: FONTS.arabicBold, fontSize: 15 },
});
