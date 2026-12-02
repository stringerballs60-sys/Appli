import { ReactNode, useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNav } from './useNav';
import { CommandPalette } from './CommandPalette';
import { NightRailNav } from './NightRailNav';

export function WebShell({ children }: { children: ReactNode }) {
  const nav = useNav();
  const [palette, setPalette] = useState(false);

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

  return (
    <View style={st.root}>
      <NightRailNav nav={nav} onSearch={() => setPalette(true)} />
      <View style={st.content}>{children}</View>
      {palette && <CommandPalette nav={nav} onClose={() => setPalette(false)} />}
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', height: '100%' as any },
  content: { flex: 1, minWidth: 0 },
});
