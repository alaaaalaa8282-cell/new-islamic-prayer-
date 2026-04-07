/**
 * تطبيق محمد عبد العظيم الطويل الإسلامي
 * Islamic App - Main Entry Point
 */

import React, { useEffect } from 'react';
import { StatusBar, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import PrayerTimesScreen  from './src/screens/PrayerTimesScreen';
import AzkarScreen        from './src/screens/AzkarScreen';
import SebhaScreen        from './src/screens/SebhaScreen';
import QuranScreen        from './src/screens/QuranScreen';
import SettingsScreen     from './src/screens/SettingsScreen';

import { AppProvider }    from './src/context/AppContext';
import { initAlarms }     from './src/services/AlarmService';
import { COLORS }         from './src/constants/theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  'مواقيت': 'clock-outline',
  'أذكار':  'book-open-variant',
  'سبحة':   'circle-outline',
  'قرآن':   'book-cross',
  'إعدادات':'cog-outline',
};

export default function App() {
  useEffect(() => { initAlarms(); }, []);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar
          barStyle="light-content"
          backgroundColor={COLORS.navyDark}
        />
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerStyle:      { backgroundColor: COLORS.navyDark },
              headerTintColor:  COLORS.gold,
              headerTitleStyle: { fontFamily: 'Amiri-Bold', fontSize: 16 },
              headerTitle:      'محمد عبد العظيم الطويل الإسلامي',
              tabBarStyle:      {
                backgroundColor: COLORS.navyDark,
                borderTopColor:  COLORS.gold + '40',
                borderTopWidth:  1,
                height:          60,
                paddingBottom:   8,
              },
              tabBarActiveTintColor:   COLORS.gold,
              tabBarInactiveTintColor: COLORS.silver,
              tabBarLabelStyle:        { fontFamily: 'Amiri-Regular', fontSize: 11 },
              tabBarIcon: ({ color, size }) => (
                <Icon name={TAB_ICONS[route.name]} size={size} color={color} />
              ),
            })}
          >
            <Tab.Screen name="مواقيت"  component={PrayerTimesScreen} />
            <Tab.Screen name="أذكار"   component={AzkarScreen} />
            <Tab.Screen name="سبحة"    component={SebhaScreen} />
            <Tab.Screen name="قرآن"    component={QuranScreen} />
            <Tab.Screen name="إعدادات" component={SettingsScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
