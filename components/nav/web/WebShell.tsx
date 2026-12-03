import { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNav } from './useNav';
import { NightRailNav } from './NightRailNav';

export function WebShell({ children }: { children: ReactNode }) {
  const nav = useNav();
  return (
    <View style={st.root}>
      <NightRailNav nav={nav} />
      <View style={st.content}>{children}</View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', height: '100%' as any },
  content: { flex: 1, minWidth: 0 },
});
