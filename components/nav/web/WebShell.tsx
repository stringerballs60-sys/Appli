import { ReactNode, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FONTS } from '@/constants/typography';
import { NAV_VIEWS, NavViewKey } from './model';
import { useNav } from './useNav';
import { CommandPalette } from './CommandPalette';
import { SignpostNav } from './SignpostNav';
import { BinderNav } from './BinderNav';
import { NightRailNav } from './NightRailNav';

const VIEW_STORE = 'kaza_nav_view';

export function WebShell({ children }: { children: ReactNode }) {
  const nav = useNav();
  const [view, setView] = useState<NavViewKey>('plaques');
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(VIEW_STORE).then((v) => {
      if (v === 'plaques' || v === 'binder' || v === 'night') setView(v);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const choose = (v: NavViewKey) => {
    setView(v);
    AsyncStorage.setItem(VIEW_STORE, v).catch(() => {});
  };
  const openPalette = () => setPalette(true);

  return (
    <View style={st.root}>
      {view === 'plaques' && <SignpostNav nav={nav} onSearch={openPalette} />}
      {view === 'binder' && <BinderNav nav={nav} onSearch={openPalette} />}
      {view === 'night' && <NightRailNav nav={nav} onSearch={openPalette} />}
      <View style={st.content}>{children}</View>
      {palette && <CommandPalette nav={nav} onClose={() => setPalette(false)} />}
      <View style={st.switcher}>
        <Text style={st.switchLabel}>Menu à tester</Text>
        {NAV_VIEWS.map((v) => (
          <Pressable key={v.key} onPress={() => choose(v.key)} style={[st.switchBtn, view === v.key && st.switchOn]} accessibilityLabel={v.label}>
            <Text style={[st.switchText, view === v.key && { color: '#FFFFFF' }]}>{v.label.slice(0, 1)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', height: '100%' as any },
  content: { flex: 1, minWidth: 0 },
  switcher: {
    position: 'absolute', left: '50%', top: 10, transform: [{ translateX: '-50%' }], zIndex: 90, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFFFFF', borderRadius: 10, padding: 4, paddingLeft: 10, opacity: 0.94,
    boxShadow: '0 6px 20px rgba(15,34,64,0.18)',
  } as any,
  switchLabel: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginRight: 4 },
  switchBtn: { width: 28, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  switchOn: { backgroundColor: '#0F2240' },
  switchText: { fontFamily: FONTS.readableBold, fontSize: 12, color: '#0F2240' },
});
