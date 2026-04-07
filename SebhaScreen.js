// src/screens/SebhaScreen.js
import React, { useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Vibration, Modal, TextInput,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useApp } from '../context/AppContext';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const TASBIH_OPTIONS = [
  { text: 'سُبْحَانَ اللَّهِ',         target: 33 },
  { text: 'الْحَمْدُ لِلَّهِ',         target: 33 },
  { text: 'اللَّهُ أَكْبَرُ',          target: 33 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', target: 100 },
  { text: 'اللَّهُمَّ صَلِّ عَلَى النَّبِيِّ', target: 100 },
];

export default function SebhaScreen() {
  const { state, dispatch } = useApp();
  const [selected, setSelected] = React.useState(0);
  const [showTargetModal, setShowTargetModal] = React.useState(false);
  const [targetInput, setTargetInput] = React.useState('');

  const scaleAnim  = useRef(new Animated.Value(1)).current;
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const ringAnim   = useRef(new Animated.Value(0)).current;

  const target  = state.sebhaTarget;
  const current = state.sebhaCurrent;
  const total   = state.sebhaTotal;
  const progress = Math.min(current / target, 1);
  const completed = Math.floor(total / target);

  const handleTap = () => {
    // Haptic feedback
    ReactNativeHapticFeedback.trigger('impactLight', { enableVibrateFallback: true });

    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.spring(scaleAnim,  { toValue: 1,    friction: 3,   useNativeDriver: true }),
    ]).start();

    dispatch({ type: 'SEBHA_TAP' });

    // Milestone pulse at completion
    if ((current + 1) % target === 0) {
      ReactNativeHapticFeedback.trigger('notificationSuccess', { enableVibrateFallback: true });
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 200, useNativeDriver: true }),
        Animated.spring(pulseAnim,  { toValue: 1,    friction: 3,   useNativeDriver: true }),
      ]).start();
    }
  };

  const handleReset = () => {
    ReactNativeHapticFeedback.trigger('notificationWarning', { enableVibrateFallback: true });
    dispatch({ type: 'SEBHA_RESET' });
  };

  const selectTasbih = (i) => {
    setSelected(i);
    dispatch({ type: 'SET', payload: { sebhaTarget: TASBIH_OPTIONS[i].target } });
    dispatch({ type: 'SEBHA_RESET' });
  };

  // Circle stroke calculation
  const radius  = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={styles.container}>
      {/* ── Tasbih selector ── */}
      <View style={styles.tasbihRow}>
        {TASBIH_OPTIONS.map((t, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.tasbihChip, i === selected && styles.tasbihChipActive]}
            onPress={() => selectTasbih(i)}
          >
            <Text style={[styles.tasbihText, i === selected && styles.tasbihTextActive]} numberOfLines={1}>
              {t.text.split(' ').slice(0, 2).join(' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Current tasbih ── */}
      <Text style={styles.currentTasbih}>{TASBIH_OPTIONS[selected].text}</Text>

      {/* ── Progress ring ── */}
      <Animated.View style={[styles.ringContainer, { transform: [{ scale: pulseAnim }] }]}>
        <svg width={260} height={260} style={{ position: 'absolute' }}>
          {/* Background ring */}
          <circle cx={130} cy={130} r={radius} fill="none" stroke={COLORS.navyBorder} strokeWidth={8} />
          {/* Progress arc */}
          <circle
            cx={130} cy={130} r={radius}
            fill="none"
            stroke={progress >= 1 ? COLORS.active : COLORS.gold}
            strokeWidth={8}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 130 130)"
          />
        </svg>

        {/* Main tap button */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity style={styles.sebhaButton} onPress={handleTap} activeOpacity={0.9}>
            <Text style={styles.sebhaCount}>{current}</Text>
            <Text style={styles.sebhaOf}>/ {target}</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>

      {/* ── Stats row ── */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{completed}</Text>
          <Text style={styles.statLabel}>مجموعة مكتملة</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{total}</Text>
          <Text style={styles.statLabel}>إجمالي التسبيحات</Text>
        </View>
      </View>

      {/* ── Controls ── */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={handleReset}>
          <Icon name="refresh" size={20} color={COLORS.danger} />
          <Text style={[styles.controlText, { color: COLORS.danger }]}>إعادة</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={() => {
          setTargetInput(String(target));
          setShowTargetModal(true);
        }}>
          <Icon name="target" size={20} color={COLORS.gold} />
          <Text style={[styles.controlText, { color: COLORS.gold }]}>الهدف</Text>
        </TouchableOpacity>
      </View>

      {/* ── Target Modal ── */}
      <Modal visible={showTargetModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>تعيين هدف التسبيح</Text>
            <TextInput
              style={styles.modalInput}
              value={targetInput}
              onChangeText={setTargetInput}
              keyboardType="number-pad"
              textAlign="center"
            />
            <TouchableOpacity style={styles.modalSave} onPress={() => {
              const n = parseInt(targetInput, 10);
              if (n > 0) dispatch({ type: 'SET', payload: { sebhaTarget: n } });
              dispatch({ type: 'SEBHA_RESET' });
              setShowTargetModal(false);
            }}>
              <Text style={styles.modalSaveText}>حفظ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: COLORS.navyDark, alignItems: 'center', paddingTop: SPACING.md },
  tasbihRow:         { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACING.xs, paddingHorizontal: SPACING.md },
  tasbihChip:        { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.xs, borderRadius: RADIUS.full, backgroundColor: COLORS.navyMid, borderWidth: 1, borderColor: COLORS.navyBorder },
  tasbihChipActive:  { borderColor: COLORS.gold, backgroundColor: COLORS.navyLight },
  tasbihText:        { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 12 },
  tasbihTextActive:  { color: COLORS.gold },
  currentTasbih:     { color: COLORS.white, fontFamily: FONTS.arabicBold, fontSize: 22, marginVertical: SPACING.lg, textAlign: 'center' },
  ringContainer:     { width: 260, height: 260, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg },
  sebhaButton:       { width: 180, height: 180, borderRadius: 90, backgroundColor: COLORS.navyMid, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.gold + '40', elevation: 12 },
  sebhaCount:        { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 64 },
  sebhaOf:           { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 18 },
  statsRow:          { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  statCard:          { backgroundColor: COLORS.navyMid, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', minWidth: 120 },
  statNum:           { color: COLORS.goldLight, fontFamily: FONTS.arabicBold, fontSize: 28 },
  statLabel:         { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 12 },
  controls:          { flexDirection: 'row', gap: SPACING.lg },
  controlBtn:        { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, padding: SPACING.md },
  controlText:       { fontFamily: FONTS.arabicBold, fontSize: 15 },
  modalOverlay:      { flex: 1, backgroundColor: '#000000BB', justifyContent: 'flex-end' },
  modalCard:         { backgroundColor: COLORS.navyMid, padding: SPACING.xl, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl },
  modalTitle:        { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 18, textAlign: 'center', marginBottom: SPACING.md },
  modalInput:        { backgroundColor: COLORS.navyDark, color: COLORS.white, fontFamily: FONTS.arabicBold, fontSize: 36, borderRadius: RADIUS.md, padding: SPACING.md, textAlign: 'center', borderWidth: 1, borderColor: COLORS.gold + '50' },
  modalSave:         { backgroundColor: COLORS.gold, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', marginTop: SPACING.md },
  modalSaveText:     { color: COLORS.navyDark, fontFamily: FONTS.arabicBold, fontSize: 17 },
});
