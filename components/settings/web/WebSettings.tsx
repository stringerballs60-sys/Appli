import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FONTS } from '@/constants/typography';
import { SETTINGS_VIEWS, SettingsView, useSettings } from './useSettings';
import { DymoView } from './DymoView';
import { CardView } from './CardView';
import { PanesView } from './PanesView';

const NUIT = '#0F2240';
const VIEW_STORE = 'kaza_settings_view';

export function WebSettings() {
  const s = useSettings();
  const [view, setView] = useState<SettingsView>('dymo');

  useEffect(() => {
    AsyncStorage.getItem(VIEW_STORE).then((v) => {
      if (v === 'dymo' || v === 'card' || v === 'panes') setView(v);
    }).catch(() => {});
  }, []);
  const choose = (v: SettingsView) => { setView(v); AsyncStorage.setItem(VIEW_STORE, v).catch(() => {}); };

  return (
    <View style={st.root}>
      <View style={st.top}>
        <Text style={st.title}>Paramètres</Text>
        <Text style={st.sub}>{s.displayName} · {s.email}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 90 }}>
        {view === 'card' ? <CardView s={s} /> : view === 'panes' ? <PanesView s={s} /> : <DymoView s={s} />}
      </ScrollView>
      <View style={st.switcher}>
        <Text style={st.switchLabel}>Version à tester :</Text>
        {SETTINGS_VIEWS.map((v) => (
          <Pressable key={v.key} onPress={() => choose(v.key)} style={[st.switchBtn, view === v.key && st.switchOn]}>
            <Text style={[st.switchText, view === v.key && { color: '#FFFFFF' }]}>{v.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F1EA' },
  top: { backgroundColor: NUIT, paddingHorizontal: 24, height: 68, justifyContent: 'center' },
  title: { fontFamily: FONTS.readableBold, fontSize: 20, color: '#FFFFFF' },
  sub: { fontFamily: FONTS.readable, fontSize: 13, color: '#AEB9CD', marginTop: 1 },
  switcher: {
    position: 'absolute', left: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFFFFF', borderRadius: 10, padding: 5, paddingLeft: 12, boxShadow: '0 6px 20px rgba(15,34,64,0.18)',
  } as any,
  switchLabel: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginRight: 4 },
  switchBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  switchOn: { backgroundColor: NUIT },
  switchText: { fontFamily: FONTS.readableBold, fontSize: 12, color: NUIT },
});
