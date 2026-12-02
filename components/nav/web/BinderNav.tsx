import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { getCurrentSeason } from '@/constants/season';
import { NavSection, URGENT_BADGES } from './model';
import { Nav } from './useNav';

const B = {
  carton: '#D7CDB8',
  papier: '#FFFDF8',
  encre: '#1E2A38',
  doux: '#6B6355',
  rouge: '#D64545',
  cadre: '#A39D92',
};
const TAB_COLORS: Record<string, string> = {
  today: '#E6CB86',
  stays: '#A9BBD1',
  homes: '#B3C4A8',
  cleaning: '#C2B5D3',
  money: '#DDA78F',
  memo: '#E8DCBC',
};
const WIDTH = 244;

function Tab({ section, index, nav }: { section: NavSection; index: number; nav: Nav }) {
  const [hover, setHover] = useState(false);
  const active = nav.activeSection?.key === section.key;
  const single = section.leaves.length === 1;
  const total = nav.sectionCount(section.leaves);
  const urgent = section.leaves.some((l) => l.badge && URGENT_BADGES.includes(l.badge) && nav.countOf(l) > 0);
  const color = TAB_COLORS[section.key] ?? '#DDD';
  const label = single ? section.leaves[0].label : section.label;

  return (
    <View style={[active && st.activeBlock]}>
      <Pressable
        onPress={() => nav.go(section.leaves[0].href)}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        accessibilityRole="link"
        accessibilityState={{ selected: active }}
        style={[
          st.tab,
          { backgroundColor: active ? B.papier : color, marginRight: active ? 0 : hover ? 8 : 16 },
          active ? st.tabActive : st.tabIdle,
          { transitionProperty: 'margin-right, background-color', transitionDuration: '160ms' } as any,
        ]}
      >
        <Text style={[st.num, active && { color: B.doux }]}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={[st.tabLabel, active && { fontSize: 16 }]} numberOfLines={1}>{label}</Text>
        {(!active || single) && total > 0 && (
          <View style={[st.pill, urgent && { backgroundColor: B.rouge }]}>
            <Text style={st.pillText}>{total}</Text>
          </View>
        )}
      </Pressable>
      {active && !single && (
        <View style={st.toc}>
          {section.leaves.map((leaf) => {
            const on = nav.activeLeaf?.key === leaf.key;
            const n = nav.countOf(leaf);
            return (
              <Pressable key={leaf.key} onPress={() => nav.go(leaf.href)} style={st.tocRow} accessibilityRole="link" accessibilityState={{ selected: on }}>
                <View style={[st.tocMark, on && { backgroundColor: B.encre }]} />
                <Text style={[st.tocText, on && { fontFamily: FONTS.readableBold, color: B.encre }]}>{leaf.label}</Text>
                <View style={st.dots} />
                <Text style={[st.tocCount, leaf.badge && URGENT_BADGES.includes(leaf.badge) && n > 0 && { color: B.rouge }]}>
                  {n > 0 ? n : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export function BinderNav({ nav, onSearch }: { nav: Nav; onSearch: () => void }) {
  const season = getCurrentSeason();
  return (
    <View style={st.root} role="navigation">
      <View style={st.labelFrame}>
        <View style={st.labelCard}>
          <Text style={st.brand}>KAZA</Text>
          <Text style={st.brandSub}>Conciergerie · saison {season.year}</Text>
        </View>
      </View>

      <Pressable onPress={onSearch} style={st.search} accessibilityRole="button" accessibilityLabel="Aller à une page, Ctrl K">
        <MaterialCommunityIcons name="magnify" size={17} color={B.doux} />
        <Text style={st.searchText}>Aller à…</Text>
        <Text style={st.kbd}>Ctrl K</Text>
      </Pressable>

      <View style={st.tabs}>
        {nav.sections.map((s, i) => <Tab key={s.key} section={s} index={i} nav={nav} />)}
      </View>

      <View style={{ flex: 1 }} />

      {nav.role === 'manager' && (
        <View style={st.actions}>
          <Pressable onPress={() => nav.go('/reservations/new')} style={({ pressed }: any) => [st.primary, pressed && { transform: [{ scale: 0.97 }] }]}>
            <MaterialCommunityIcons name="plus" size={16} color={B.papier} />
            <Text style={st.primaryText}>Réservation</Text>
          </Pressable>
          <Pressable onPress={() => nav.go('/reservations/block')} style={st.ghost} accessibilityLabel="Bloquer des dates">
            <MaterialCommunityIcons name="lock-outline" size={17} color={B.encre} />
          </Pressable>
        </View>
      )}

      <View style={st.foot}>
        <View style={st.avatar}><Text style={st.avatarText}>{nav.name.slice(0, 1).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={st.who} numberOfLines={1}>{nav.name}</Text>
          <Text style={st.role}>{nav.roleLabel}</Text>
        </View>
        {nav.footer.map((l) => (
          <Pressable key={l.key} onPress={() => nav.go(l.href)} style={[st.iconBtn, nav.activeLeaf?.key === l.key && { backgroundColor: B.papier }]} accessibilityLabel={l.label}>
            <MaterialCommunityIcons name={l.icon as any} size={18} color={B.encre} />
          </Pressable>
        ))}
        <Pressable onPress={nav.signOut} style={st.iconBtn} accessibilityLabel="Se déconnecter">
          <MaterialCommunityIcons name="logout" size={18} color={B.doux} />
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { width: WIDTH, backgroundColor: B.carton, paddingTop: 18 },
  labelFrame: { marginHorizontal: 18, borderWidth: 3, borderColor: B.cadre, borderRadius: 4, padding: 3, backgroundColor: '#C8C2B6', marginBottom: 18 },
  labelCard: { backgroundColor: '#FFFFFF', paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center' },
  brand: { fontFamily: FONTS.readableBold, fontSize: 20, letterSpacing: 6, color: B.encre },
  brandSub: { fontFamily: FONTS.readable, fontSize: 11, color: B.doux, marginTop: 1 },
  search: {
    marginHorizontal: 18, marginBottom: 16, height: 38, borderRadius: 8, backgroundColor: 'rgba(255,253,248,0.7)',
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10,
  },
  searchText: { flex: 1, fontFamily: FONTS.readable, fontSize: 14, color: B.doux },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 10, color: B.doux, borderWidth: 1, borderColor: '#BDB29C', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  tabs: { gap: 6, paddingLeft: 12 },
  activeBlock: { backgroundColor: B.papier, borderTopLeftRadius: 10, borderBottomLeftRadius: 10, boxShadow: '-2px 2px 6px rgba(30,42,56,0.10)' } as any,
  tab: { height: 46, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 12, paddingRight: 12, cursor: 'pointer' as any },
  tabIdle: { borderTopRightRadius: 9, borderBottomRightRadius: 9, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.06)' } as any,
  tabActive: { borderTopLeftRadius: 10 },
  num: { fontFamily: FONTS.readableBold, fontSize: 11, color: 'rgba(30,42,56,0.55)', fontVariant: ['tabular-nums'], width: 18 },
  tabLabel: { flex: 1, fontFamily: FONTS.readableBold, fontSize: 15, color: B.encre },
  pill: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: B.encre, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  pillText: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  toc: { paddingLeft: 40, paddingRight: 16, paddingBottom: 12, gap: 2 },
  tocRow: { flexDirection: 'row', alignItems: 'center', height: 32, gap: 8 },
  tocMark: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: B.encre },
  tocText: { fontFamily: FONTS.readable, fontSize: 14, color: '#3D4652' },
  dots: { flex: 1, borderBottomWidth: 1.5, borderStyle: 'dotted', borderColor: '#C7BEAD', marginTop: 8 },
  tocCount: { fontFamily: FONTS.readableBold, fontSize: 13, color: B.encre, fontVariant: ['tabular-nums'], minWidth: 14, textAlign: 'right' },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 12, marginTop: 16 },
  primary: { flex: 1, height: 38, borderRadius: 8, backgroundColor: B.encre, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primaryText: { fontFamily: FONTS.readableBold, fontSize: 13, color: B.papier },
  ghost: { width: 40, height: 38, borderRadius: 8, backgroundColor: 'rgba(255,253,248,0.7)', alignItems: 'center', justifyContent: 'center' },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 16, paddingRight: 8, height: 62, borderTopWidth: 1, borderTopColor: '#C4B9A2' },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: B.encre, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#FFFFFF' },
  who: { fontFamily: FONTS.readableBold, fontSize: 13, color: B.encre },
  role: { fontFamily: FONTS.readable, fontSize: 11, color: B.doux },
  iconBtn: { width: 36, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
