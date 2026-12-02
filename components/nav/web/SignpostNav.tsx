import { ReactNode, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { getCurrentSeason } from '@/constants/season';
import { BADGE_LABELS, NavSection, URGENT_BADGES } from './model';
import { Nav } from './useNav';

const P = {
  chaux: '#ECE8E0',
  plaque: '#FBFAF6',
  nuit: '#0F2240',
  corse: '#8A6A4A',
  or: '#C9A227',
  rouge: '#D64545',
  doux: '#5B6472',
  socle: '#D9D3C7',
};
const WIDTH = 252;
const POLE_X = 30;
const POINT = 16;

function Arrow({ height, fill, edge, children, hover }: { height: number; fill: string; edge: string; children: ReactNode; hover?: boolean }) {
  const half = height / 2;
  return (
    <View style={[{ flexDirection: 'row', height, transform: [{ translateX: hover ? 3 : 0 }] }, { transitionProperty: 'transform', transitionDuration: '160ms' } as any]}>
      <View style={{ flex: 1, backgroundColor: fill, borderWidth: 1.5, borderRightWidth: 0, borderColor: edge, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 2 }}>
        {children}
      </View>
      <View style={{ width: POINT, height }}>
        <View style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, borderTopWidth: half, borderBottomWidth: half, borderLeftWidth: POINT, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: edge }} />
        <View style={{ position: 'absolute', left: 0, top: 1.5, width: 0, height: 0, borderTopWidth: half - 1.5, borderBottomWidth: half - 1.5, borderLeftWidth: POINT - 2.2, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: fill }} />
      </View>
    </View>
  );
}

function SectionPlaque({ section, nav }: { section: NavSection; nav: Nav }) {
  const [hover, setHover] = useState(false);
  const active = nav.activeSection?.key === section.key;
  const expanded = active && section.leaves.length > 1;
  const total = nav.sectionCount(section.leaves);
  const urgent = section.leaves.some((l) => l.badge && URGENT_BADGES.includes(l.badge) && nav.countOf(l) > 0);
  const label = section.leaves.length === 1 ? section.leaves[0].label : section.label;

  return (
    <View>
      <Pressable
        onPress={() => nav.go(section.leaves[0].href)}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        accessibilityRole="link"
        accessibilityState={{ selected: active }}
        accessibilityLabel={`${label}${total ? `, ${total}` : ''}`}
        style={({ pressed }: any) => [{ marginLeft: 14, marginRight: 12 }, pressed && { opacity: 0.85 }]}
      >
        <Arrow height={52} fill={active ? P.nuit : P.plaque} edge={P.nuit} hover={hover && !active}>
          <View style={{ flex: 1 }}>
            <Text style={[st.label, active && { color: '#FFFFFF' }]}>{label}</Text>
            <Text style={[st.corse, active && { color: P.or }]}>{section.corse}</Text>
          </View>
          {!expanded && total > 0 && (
            <Text style={[st.count, urgent && { color: P.rouge }, active && { color: P.or }]}>{total}</Text>
          )}
        </Arrow>
      </Pressable>
      {expanded && (
        <View style={{ marginLeft: 44, marginRight: 22, marginTop: 0 }}>
          {section.leaves.map((leaf) => {
            const on = nav.activeLeaf?.key === leaf.key;
            const n = nav.countOf(leaf);
            return (
              <View key={leaf.key}>
                <View style={st.chains}>
                  <View style={st.chain} />
                  <View style={st.chain} />
                </View>
                <Pressable
                  onPress={() => nav.go(leaf.href)}
                  accessibilityRole="link"
                  accessibilityState={{ selected: on }}
                  accessibilityHint={n && leaf.badge ? BADGE_LABELS[leaf.badge](n) : leaf.hint}
                >
                  <Arrow height={34} fill={on ? '#FFFFFF' : '#F4F1EA'} edge={on ? P.nuit : '#B7AE9E'}>
                    <Text style={[st.sub, on && { color: P.nuit, fontFamily: FONTS.readableBold }]} numberOfLines={1}>{leaf.label}</Text>
                    {n > 0 && <Text style={[st.subCount, leaf.badge && URGENT_BADGES.includes(leaf.badge) && { color: P.rouge }]}>{n}</Text>}
                  </Arrow>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

export function SignpostNav({ nav, onSearch }: { nav: Nav; onSearch: () => void }) {
  const season = getCurrentSeason();
  return (
    <View style={st.root} role="navigation">
      <LinearGradient
        colors={['#8C9196', '#D3D6D9', '#8C9196']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={st.pole}
      />
      <View style={st.finial} />

      <View style={st.brand}>
        <Text style={st.brandName}>KAZA</Text>
        <Text style={st.brandSub}>Lama · saison {season.year}</Text>
      </View>

      <Pressable onPress={onSearch} style={st.search} accessibilityRole="button" accessibilityLabel="Aller à une page, Ctrl K">
        <MaterialCommunityIcons name="magnify" size={17} color={P.doux} />
        <Text style={st.searchText}>Aller à…</Text>
        <Text style={st.kbd}>Ctrl K</Text>
      </Pressable>

      <View style={st.list}>
        {nav.sections.map((s) => <SectionPlaque key={s.key} section={s} nav={nav} />)}
      </View>

      <View style={{ flex: 1 }} />

      {nav.role === 'manager' && (
        <View style={st.actions}>
          <Pressable onPress={() => nav.go('/reservations/new')} style={({ pressed }: any) => [st.primary, pressed && { transform: [{ scale: 0.97 }] }]}>
            <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
            <Text style={st.primaryText}>Réservation</Text>
          </Pressable>
          <Pressable onPress={() => nav.go('/reservations/block')} style={st.ghost} accessibilityLabel="Bloquer des dates">
            <MaterialCommunityIcons name="lock-outline" size={16} color={P.nuit} />
            <Text style={st.ghostText}>Bloquer</Text>
          </Pressable>
        </View>
      )}

      <View style={st.socle}>
        <View style={{ flex: 1 }}>
          <Text style={st.who} numberOfLines={1}>{nav.name}</Text>
          <Text style={st.role}>{nav.roleLabel}</Text>
        </View>
        {nav.footer.map((l) => (
          <Pressable key={l.key} onPress={() => nav.go(l.href)} style={[st.iconBtn, nav.activeLeaf?.key === l.key && { backgroundColor: '#FFFFFF' }]} accessibilityLabel={l.label}>
            <MaterialCommunityIcons name={l.icon as any} size={18} color={P.nuit} />
          </Pressable>
        ))}
        <Pressable onPress={nav.signOut} style={st.iconBtn} accessibilityLabel="Se déconnecter">
          <MaterialCommunityIcons name="logout" size={18} color={P.doux} />
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { width: WIDTH, backgroundColor: P.chaux, paddingTop: 18, borderRightWidth: 1, borderRightColor: '#DCD6CB' },
  pole: { position: 'absolute', left: POLE_X, width: 7, top: 134, bottom: 128, borderRadius: 2 },
  finial: { position: 'absolute', left: POLE_X - 2, top: 128, width: 11, height: 11, borderRadius: 6, backgroundColor: '#7D8287' },
  brand: { paddingLeft: 20, marginBottom: 22 },
  brandName: { fontFamily: FONTS.stubSerif, fontSize: 32, color: P.nuit, letterSpacing: 2, lineHeight: 34 },
  brandSub: { fontFamily: FONTS.readable, fontSize: 12, color: P.corse },
  search: {
    marginLeft: 14, marginRight: 14, marginBottom: 18, height: 38, borderRadius: 6, backgroundColor: '#FFFFFF',
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: '#D6CFC2',
  },
  searchText: { flex: 1, fontFamily: FONTS.readable, fontSize: 14, color: P.doux },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 10, color: P.doux, borderWidth: 1, borderColor: '#DAD4C6', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  list: { gap: 10 },
  label: { fontFamily: FONTS.readableBold, fontSize: 15, color: P.nuit, lineHeight: 18 },
  corse: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: P.corse, lineHeight: 15 },
  count: { fontFamily: FONTS.readableBold, fontSize: 17, color: P.nuit, fontVariant: ['tabular-nums'], marginLeft: 6 },
  chains: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, height: 6 },
  chain: { width: 1.5, height: 6, backgroundColor: '#9A9184' },
  sub: { flex: 1, fontFamily: FONTS.readable, fontSize: 13, color: '#3B4555' },
  subCount: { fontFamily: FONTS.readableBold, fontSize: 13, color: P.nuit, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, marginBottom: 12, marginTop: 16 },
  primary: { flex: 1, height: 38, borderRadius: 6, backgroundColor: P.nuit, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primaryText: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#FFFFFF' },
  ghost: { height: 38, borderRadius: 6, borderWidth: 1, borderColor: '#BDB4A5', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10 },
  ghostText: { fontFamily: FONTS.readableBold, fontSize: 13, color: P.nuit },
  socle: { backgroundColor: P.socle, flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 16, paddingRight: 8, height: 60, borderTopWidth: 1, borderTopColor: '#C9C1B2' },
  who: { fontFamily: FONTS.readableBold, fontSize: 13, color: P.nuit },
  role: { fontFamily: FONTS.readable, fontSize: 11, color: P.doux },
  iconBtn: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
