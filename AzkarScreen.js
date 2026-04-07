// src/screens/AzkarScreen.js
import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Animated,
} from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { COLORS, FONTS, SPACING, RADIUS } from '../constants/theme';

const AZKAR_DATA = {
  morning: [
    { id: 'm1', text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', count: 1 },
    { id: 'm2', text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ', count: 1 },
    { id: 'm3', text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ', count: 1 },
    { id: 'm4', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100 },
    { id: 'm5', text: 'لَا إِلَهَ إِلَّا اللَّهُ، وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', count: 10 },
    { id: 'm6', text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي وَبَصَرِي', count: 3 },
    { id: 'm7', text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', count: 7 },
  ],
  evening: [
    { id: 'e1', text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', count: 1 },
    { id: 'e2', text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ', count: 1 },
    { id: 'e3', text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', count: 3 },
    { id: 'e4', text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', count: 3 },
    { id: 'e5', text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا', count: 3 },
    { id: 'e6', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ', count: 1 },
  ],
};

function ZikrCard({ item }) {
  const [done, setDone] = useState(0);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const completed = done >= item.count;

  const tap = () => {
    if (completed) return;
    ReactNativeHapticFeedback.trigger('impactLight', { enableVibrateFallback: true });
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.96, duration: 60, useNativeDriver: true }),
      Animated.spring(scaleAnim,  { toValue: 1,    friction: 4,  useNativeDriver: true }),
    ]).start();
    setDone(d => d + 1);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.zikrCard, completed && styles.zikrCardDone]}
        onPress={tap}
        activeOpacity={0.85}
      >
        <Text style={[styles.zikrText, completed && styles.zikrTextDone]}>
          {item.text}
        </Text>
        <View style={styles.zikrFooter}>
          <Text style={styles.zikrProgress}>
            {done} / {item.count}
          </Text>
          {completed && (
            <Text style={styles.doneLabel}>✓ مكتمل</Text>
          )}
        </View>
        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(done / item.count, 1) * 100}%` }]} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function AzkarScreen() {
  const [tab, setTab] = useState('morning');
  const data = AZKAR_DATA[tab];

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        {[{ key:'morning', label:'أذكار الصباح ☀️' }, { key:'evening', label:'أذكار المساء 🌙' }].map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={i => i.id}
        renderItem={({ item }) => <ZikrCard item={item} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.navyDark },
  tabs:          { flexDirection: 'row', margin: SPACING.md, backgroundColor: COLORS.navyMid, borderRadius: RADIUS.md, padding: 4 },
  tab:           { flex: 1, padding: SPACING.sm, alignItems: 'center', borderRadius: RADIUS.sm },
  tabActive:     { backgroundColor: COLORS.navyLight, borderWidth: 1, borderColor: COLORS.gold + '60' },
  tabText:       { color: COLORS.silver, fontFamily: FONTS.arabic, fontSize: 14 },
  tabTextActive: { color: COLORS.gold, fontFamily: FONTS.arabicBold },
  list:          { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl },
  zikrCard:      { backgroundColor: COLORS.navyMid, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.navyBorder },
  zikrCardDone:  { borderColor: COLORS.active + '60', opacity: 0.7 },
  zikrText:      { color: COLORS.white, fontFamily: FONTS.arabic, fontSize: 17, lineHeight: 32, textAlign: 'right' },
  zikrTextDone:  { color: COLORS.silver },
  zikrFooter:    { flexDirection: 'row', justifyContent: 'space-between', marginTop: SPACING.sm },
  zikrProgress:  { color: COLORS.gold, fontFamily: FONTS.arabicBold, fontSize: 14 },
  doneLabel:     { color: COLORS.active, fontFamily: FONTS.arabicBold, fontSize: 14 },
  progressBar:   { height: 3, backgroundColor: COLORS.navyBorder, borderRadius: 2, marginTop: SPACING.xs, overflow: 'hidden' },
  progressFill:  { height: '100%', backgroundColor: COLORS.gold, borderRadius: 2 },
});
