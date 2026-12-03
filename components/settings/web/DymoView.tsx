import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FONTS } from '@/constants/typography';
import { Settings } from './useSettings';
import { AppInfo, Ical, NameField, PasswordLink, Seasons, Shortcuts, Stepper } from './parts';

const TILTS = [-1.2, 0.8, -0.6, 1.1, -0.9, 0.5];

function Label({ text, i, red }: { text: string; i: number; red?: boolean }) {
  return (
    <View style={[st.tape, red && { backgroundColor: '#A3302A' }, { transform: [{ rotate: `${TILTS[i % TILTS.length]}deg` }] }]}>
      <Text style={st.tapeText}>{text.toUpperCase()}</Text>
    </View>
  );
}

function Block({ title, i, children, red, wide }: { title: string; i: number; children: ReactNode; red?: boolean; wide?: boolean }) {
  return (
    <View style={[st.block, wide && { flexBasis: '100%' as any }]}>
      <View style={st.screws}><View style={st.screw} /><View style={st.screw} /></View>
      <Label text={title} i={i} red={red} />
      <View style={{ marginTop: 16 }}>{children}</View>
    </View>
  );
}

export function DymoView({ s }: { s: Settings }) {
  return (
    <View style={st.panel}>
      <Block title="Profil" i={0}>
        <View style={{ gap: 18 }}>
          <NameField s={s} />
          <PasswordLink s={s} />
        </View>
      </Block>
      <Block title="Ménage" i={1}>
        <Stepper s={s} />
      </Block>
      <Block title="Saison" i={2}>
        <Seasons s={s} />
      </Block>
      <Block title="Synchro iCal" i={3}>
        <Ical s={s} />
      </Block>
      <Block title="Raccourcis" i={4}>
        <Shortcuts s={s} />
      </Block>
      <Block title="Application" i={5} red>
        <AppInfo s={s} />
      </Block>
    </View>
  );
}

const st = StyleSheet.create({
  panel: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, backgroundColor: '#E4E2DD', borderRadius: 14, padding: 22, borderWidth: 1, borderColor: '#D3D0C8', maxWidth: 1180 },
  block: { flexGrow: 1, flexBasis: 340, backgroundColor: '#F7F6F3', borderRadius: 10, padding: 20, paddingTop: 22, boxShadow: '0 1px 0 #FFFFFF inset, 0 2px 4px rgba(40,40,40,0.08)' } as any,
  screws: { position: 'absolute', top: 8, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' },
  screw: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C9C6BF', boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.25)' } as any,
  tape: { alignSelf: 'flex-start', backgroundColor: '#1B1B1B', borderRadius: 3, paddingHorizontal: 12, paddingVertical: 5, boxShadow: '0 2px 3px rgba(0,0,0,0.25)' } as any,
  tapeText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#F2F2F2', letterSpacing: 3, textShadow: '0 -1px 0 rgba(0,0,0,0.6)' } as any,
});
