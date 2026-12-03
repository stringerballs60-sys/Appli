import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Settings } from './useSettings';
import { AppInfo, Ical, NameField, PasswordLink, Seasons, Shortcuts, Stepper } from './parts';

const SECTIONS = [
  { key: 'profile', label: 'Profil', hint: 'Nom, mot de passe', icon: 'account-circle-outline' },
  { key: 'cleaning', label: 'Ménage', hint: 'Ménages par jour', icon: 'broom' },
  { key: 'season', label: 'Saison', hint: '15 mars → 15 novembre', icon: 'weather-sunny' },
  { key: 'ical', label: 'Synchro iCal', hint: 'Airbnb, Booking', icon: 'sync' },
  { key: 'shortcuts', label: 'Raccourcis', hint: 'Tarifs, dates, équipe', icon: 'arrow-top-right' },
  { key: 'app', label: 'Application', hint: 'Version, déconnexion', icon: 'information-outline' },
] as const;
type Key = (typeof SECTIONS)[number]['key'];

export function PanesView({ s }: { s: Settings }) {
  const [sel, setSel] = useState<Key>('profile');
  const cur = SECTIONS.find((x) => x.key === sel)!;
  return (
    <View style={st.wrap}>
      <View style={st.nav}>
        {SECTIONS.map((x) => {
          const on = x.key === sel;
          return (
            <Pressable key={x.key} onPress={() => setSel(x.key)} style={({ hovered }: any) => [st.item, on && st.itemOn, hovered && !on && { backgroundColor: 'rgba(15,34,64,0.04)' }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
              <View style={[st.icon, on && { backgroundColor: '#E8CF7A' }]}>
                <MaterialCommunityIcons name={x.icon as any} size={18} color="#0F2240" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.itemLabel}>{x.label}</Text>
                <Text style={st.itemHint}>{x.hint}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={st.pane}>
        <Text style={st.paneTitle}>{cur.label}</Text>
        <View style={{ marginTop: 18, gap: 22, maxWidth: 560 }}>
          {sel === 'profile' && <><NameField s={s} /><PasswordLink s={s} /></>}
          {sel === 'cleaning' && <Stepper s={s} />}
          {sel === 'season' && <Seasons s={s} />}
          {sel === 'ical' && <Ical s={s} />}
          {sel === 'shortcuts' && <Shortcuts s={s} />}
          {sel === 'app' && <AppInfo s={s} />}
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', maxWidth: 1080, backgroundColor: '#FFFDF8', borderRadius: 16, borderWidth: 1, borderColor: '#E6DFD1', overflow: 'hidden', minHeight: 520 },
  nav: { width: 290, backgroundColor: '#F7F2E7', padding: 12, gap: 4, borderRightWidth: 1, borderRightColor: '#E6DFD1' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 10 },
  itemOn: { backgroundColor: '#FFFFFF', boxShadow: '0 1px 2px rgba(15,34,64,0.08), 0 4px 10px rgba(15,34,64,0.06)' } as any,
  icon: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#ECE6D8', alignItems: 'center', justifyContent: 'center' },
  itemLabel: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#0F2240' },
  itemHint: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A8272' },
  pane: { flex: 1, padding: 32 },
  paneTitle: { fontFamily: FONTS.stubSerif, fontSize: 36, color: '#0F2240' },
});
