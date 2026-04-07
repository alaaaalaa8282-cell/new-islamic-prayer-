// src/context/AppContext.js
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext(null);

const DEFAULT_STATE = {
  // Location
  autoLocation:   true,
  latitude:       30.0444,   // Cairo default
  longitude:      31.2357,
  cityName:       'القاهرة',

  // Prayer times (will be calculated dynamically)
  prayerTimes:    {},
  manualOverrides:{},        // { Fajr: '04:30', ... }

  // Hijri date
  hijriOverride:  null,      // string or null

  // Audio: { Fajr: { uri, name }, Dhuhr: {...}, ... , Sallu: {...} }
  audioFiles:     {},

  // Alarm toggles
  alarmToggles:   { Fajr:true, Sunrise:false, Dhuhr:true, Asr:true, Maghrib:true, Isha:true },

  // Sallu reminders (minutes before)
  salluMinutes:   [10, 15, 30],

  // Sebha
  sebhaTarget:    33,
  sebhaCurrent:   0,
  sebhaTotal:     0,

  // Calculation method
  calcMethod:     'Egyptian',  // Egyptian General Authority of Survey
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':           return { ...state, ...action.payload };
    case 'SET':            return { ...state, ...action.payload };
    case 'SET_OVERRIDE':   return { ...state, manualOverrides: { ...state.manualOverrides, ...action.payload } };
    case 'SET_AUDIO':      return { ...state, audioFiles: { ...state.audioFiles, ...action.payload } };
    case 'TOGGLE_ALARM':   return { ...state, alarmToggles: { ...state.alarmToggles, [action.prayer]: !state.alarmToggles[action.prayer] } };
    case 'TOGGLE_SALLU':   {
      const mins = state.salluMinutes.includes(action.minutes)
        ? state.salluMinutes.filter(m => m !== action.minutes)
        : [...state.salluMinutes, action.minutes];
      return { ...state, salluMinutes: mins };
    }
    case 'SEBHA_TAP':      return { ...state, sebhaCurrent: state.sebhaCurrent + 1, sebhaTotal: state.sebhaTotal + 1 };
    case 'SEBHA_RESET':    return { ...state, sebhaCurrent: 0 };
    default:               return state;
  }
}

const PERSIST_KEYS = ['autoLocation','latitude','longitude','cityName',
  'manualOverrides','hijriOverride','audioFiles','alarmToggles',
  'salluMinutes','sebhaTarget','sebhaTotal','calcMethod'];

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE);

  // Load persisted state
  useEffect(() => {
    AsyncStorage.getItem('@islamicApp:state').then(raw => {
      if (raw) {
        try {
          const saved = JSON.parse(raw);
          const filtered = Object.fromEntries(
            Object.entries(saved).filter(([k]) => PERSIST_KEYS.includes(k))
          );
          dispatch({ type: 'LOAD', payload: filtered });
        } catch {}
      }
    });
  }, []);

  // Persist on change
  useEffect(() => {
    const toPersist = Object.fromEntries(
      Object.entries(state).filter(([k]) => PERSIST_KEYS.includes(k))
    );
    AsyncStorage.setItem('@islamicApp:state', JSON.stringify(toPersist));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
