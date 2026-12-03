import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FONTS } from '@/constants/typography';
import { Settings } from './useSettings';
import { AppInfo, Ical, NameField, PasswordLink, Seasons, Shortcuts, Stepper } from './parts';

function Fiche({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={st.fiche}>
      <View style={st.ficheHead}>
        <Text style={st.ficheTitle}>{title}</Text>
      </View>
      <View style={{ padding: 18 }}>{children}</View>
    </View>
  );
}

export function CardView({ s }: { s: Settings }) {
  return (
    <View style={st.wrap}>
      <View style={st.left}>
        <View style={st.card}>
          <View style={st.cardStamp}><Text style={st.cardStampText}>KAZA</Text></View>
          <Text style={st.cardName}>{s.displayName}</Text>
          <Text style={st.cardRole}>Conciergerie · Lama, Haute-Corse</Text>
          <View style={st.cardRule} />
          <Text style={st.cardMail}>{s.email}</Text>
          <Text style={st.cardSeason}>Saison {s.currentYear}</Text>
        </View>
        <View style={st.under}>
          <NameField s={s} />
          <PasswordLink s={s} />
          <AppInfo s={s} />
        </View>
      </View>
      <View style={st.right}>
        <Fiche title="Ménage"><Stepper s={s} /></Fiche>
        <Fiche title="Saison"><Seasons s={s} /></Fiche>
        <Fiche title="Synchro iCal"><Ical s={s} /></Fiche>
        <Fiche title="Raccourcis"><Shortcuts s={s} /></Fiche>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 28, maxWidth: 1180, alignItems: 'flex-start' },
  left: { width: 420, gap: 22 },
  card: {
    height: 240, backgroundColor: '#FFFDF8', borderRadius: 6, padding: 28, justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(42,36,24,0.08), 0 14px 30px rgba(42,36,24,0.14)', transform: [{ rotate: '-1.2deg' }],
  } as any,
  cardStamp: { position: 'absolute', top: 20, right: 22, borderWidth: 2, borderColor: '#B4453A', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 2, transform: [{ rotate: '6deg' }], opacity: 0.85 },
  cardStampText: { fontFamily: FONTS.readableBold, fontSize: 12, letterSpacing: 3, color: '#B4453A' },
  cardName: { fontFamily: FONTS.stubSerif, fontSize: 40, color: '#1E2A38', lineHeight: 44 },
  cardRole: { fontFamily: FONTS.readable, fontSize: 14, color: '#6B6355', marginTop: 4 },
  cardRule: { height: 1, backgroundColor: '#E6DFD1', marginVertical: 16, width: 120 },
  cardMail: { fontFamily: FONTS.readable, fontSize: 14, color: '#1E2A38' },
  cardSeason: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 13, color: '#9A6B12', marginTop: 2 },
  under: { gap: 20, backgroundColor: '#FFFDF8', borderRadius: 12, padding: 20, borderWidth: 1, borderColor: '#E6DFD1' },
  right: { flex: 1, gap: 16 },
  fiche: {
    backgroundColor: '#FFFFFF', borderRadius: 4, overflow: 'hidden',
    backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #DCE6F0 27px, #DCE6F0 28px)',
    boxShadow: '0 1px 2px rgba(42,36,24,0.08), 0 6px 14px rgba(42,36,24,0.07)',
  } as any,
  ficheHead: { borderBottomWidth: 2, borderBottomColor: '#E8A3A0', paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#FFFFFF' },
  ficheTitle: { fontFamily: FONTS.stubSerif, fontSize: 22, color: '#1E2A38' },
});
