import { ReactNode, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { getCurrentSeason } from '@/constants/season';
import { BADGE_LABELS, NavLeaf, NavSection, URGENT_BADGES } from './model';
import { Nav } from './useNav';

const N = {
  nuit: '#0F2240',
  nuitHaut: '#0B1A33',
  nuitBas: '#1B3460',
  fenetre: '#E8CF7A',
  lune: '#F4EBD0',
  pale: '#AEB9CD',
  plaque: '#FBFAF6',
  papier: '#FFFDF8',
  encre: '#0F2240',
  corse: '#8A6A4A',
  doux: '#5B6472',
  rouge: '#E06060',
  rougeTexte: '#C03A3A',
};
const RAIL = 82;
const VOLET = 300;
const POINT = 16;

function Arrow({ height, fill, edge, children }: { height: number; fill: string; edge: string; children: ReactNode }) {
  const half = height / 2;
  return (
    <View style={{ flexDirection: 'row', height }}>
      <View style={{ flex: 1, backgroundColor: fill, borderWidth: 1.5, borderRightWidth: 0, borderColor: edge, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 4, gap: 10 }}>
        {children}
      </View>
      <View style={{ width: POINT, height }}>
        <View style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, borderTopWidth: half, borderBottomWidth: half, borderLeftWidth: POINT, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: edge }} />
        <View style={{ position: 'absolute', left: 0, top: 1.5, width: 0, height: 0, borderTopWidth: half - 1.5, borderBottomWidth: half - 1.5, borderLeftWidth: POINT - 2.2, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: fill }} />
      </View>
    </View>
  );
}

type Tip = { key: string; top: number; title: string; corse?: string; line?: string; urgent?: boolean };

export function NightRailNav({ nav, onSearch }: { nav: Nav; onSearch: () => void }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const slots = useRef<Record<string, number>>({});
  const windowsY = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const season = getCurrentSeason();

  const keep = () => { if (timer.current) clearTimeout(timer.current); };
  const closeMenuSoon = () => {
    keep();
    timer.current = setTimeout(() => setMenuOpen(false), 220);
  };
  const openMenu = () => { keep(); setTip(null); setMenuOpen(true); };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenuOpen(false); setTip(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (href: string) => {
    setMenuOpen(false);
    setTip(null);
    nav.go(href);
  };

  const visible = (s: NavSection) => s.leaves.filter((l) => !l.hidden);
  const menu = nav.sections.find((s) => s.key === 'menu');
  const places = nav.sections.filter((s) => s.key !== 'menu');

  const tipFor = (s: NavSection): Tip => {
    const lead = visible(s)[0] ?? s.leaves[0];
    const n = nav.countOf(lead);
    return {
      key: s.key,
      top: windowsY.current + (slots.current[s.key] ?? 0),
      title: s.label,
      corse: s.corse,
      line: n > 0 && lead.badge ? BADGE_LABELS[lead.badge](n) : lead.hint,
      urgent: !!lead.badge && URGENT_BADGES.includes(lead.badge) && n > 0,
    };
  };

  const windowFor = (s: NavSection, opts: { onPress: () => void; onHoverIn: () => void; onHoverOut: () => void; lit: boolean; hover: boolean }) => {
    const total = nav.sectionCount(s.leaves);
    const urgent = visible(s).some((l) => l.badge && URGENT_BADGES.includes(l.badge) && nav.countOf(l) > 0);
    return (
      <Pressable
        key={s.key}
        onLayout={(e) => { slots.current[s.key] = e.nativeEvent.layout.y; }}
        onPress={opts.onPress}
        onHoverIn={opts.onHoverIn}
        onHoverOut={opts.onHoverOut}
        onFocus={opts.onHoverIn}
        onBlur={opts.onHoverOut}
        accessibilityRole="link"
        accessibilityState={{ selected: opts.lit }}
        accessibilityLabel={`${s.label}${total ? `, ${total}` : ''}`}
        style={st.slot}
      >
        {({ pressed }: any) => (
          <>
            <View
              style={[
                st.window,
                opts.lit && st.windowLit,
                opts.hover && !opts.lit && st.windowHover,
                pressed && { transform: [{ scale: 0.95 }] },
                { transitionProperty: 'background-color, box-shadow, transform', transitionDuration: '180ms' } as any,
              ]}
            >
              <MaterialCommunityIcons name={s.icon as any} size={21} color={opts.lit ? N.nuit : N.pale} />
              {total > 0 && (
                <View style={[st.badge, urgent && { backgroundColor: N.rouge }, opts.lit && { backgroundColor: N.nuit }]}>
                  <Text style={[st.badgeText, opts.lit && { color: N.fenetre }]}>{total}</Text>
                </View>
              )}
            </View>
            <Text style={[st.windowLabel, opts.lit && { color: N.fenetre }]} numberOfLines={1}>{s.label}</Text>
          </>
        )}
      </Pressable>
    );
  };

  const menuActive = nav.activeSection?.key === 'menu';

  return (
    <View style={st.root} role="navigation">
      <LinearGradient colors={[N.nuitHaut, N.nuit, N.nuitBas]} style={st.rail}>
        <View style={st.pole} />
        <View style={st.moonWrap}>
          <View style={st.moon} />
          <Text style={st.brand}>KAZA</Text>
        </View>

        <Pressable onPress={onSearch} style={({ hovered }: any) => [st.searchBtn, hovered && { borderColor: 'rgba(232,207,122,0.5)' }]} accessibilityLabel="Aller à une page, Ctrl K">
          <MaterialCommunityIcons name="magnify" size={20} color={N.pale} />
          <Text style={st.kbd}>Ctrl K</Text>
        </Pressable>

        <View style={st.windows} onLayout={(e) => { windowsY.current = e.nativeEvent.layout.y; }}>
          {places.map((s) =>
            windowFor(s, {
              onPress: () => go((visible(s)[0] ?? s.leaves[0]).href),
              onHoverIn: () => { setMenuOpen(false); setTip(tipFor(s)); },
              onHoverOut: () => setTip(null),
              lit: nav.activeSection?.key === s.key,
              hover: tip?.key === s.key,
            })
          )}
          {menu && (
            <>
              <View style={st.sep} />
              {windowFor(menu, {
                onPress: () => (menuOpen ? setMenuOpen(false) : openMenu()),
                onHoverIn: openMenu,
                onHoverOut: closeMenuSoon,
                lit: menuActive,
                hover: menuOpen,
              })}
            </>
          )}
        </View>

        <View style={{ flex: 1 }} />

        {nav.role === 'manager' && (
          <Pressable
            onPress={() => go('/reservations/new')}
            onHoverIn={() => setTip({ key: 'plus', top: -1, title: 'Nouvelle réservation', line: 'Bloquer des dates : Ctrl K' })}
            onHoverOut={() => setTip(null)}
            style={({ pressed }: any) => [st.plus, pressed && { transform: [{ scale: 0.95 }] }]}
            accessibilityLabel="Nouvelle réservation"
          >
            <MaterialCommunityIcons name="plus" size={22} color={N.nuit} />
          </Pressable>
        )}
        <View style={st.avatar} accessibilityLabel={`${nav.name}, ${nav.roleLabel}`}>
          <Text style={st.avatarText}>{nav.name.slice(0, 1).toUpperCase()}</Text>
        </View>
      </LinearGradient>

      <View
        pointerEvents="none"
        style={[
          st.tip,
          tip && tip.top >= 0 ? { top: tip.top + 2 } : { bottom: 66 },
          { opacity: tip ? 1 : 0, transform: [{ translateX: tip ? 0 : -8 }] },
          { transitionProperty: 'opacity, transform', transitionDuration: '140ms' } as any,
        ]}
      >
        {tip && (
          <Arrow height={tip.corse ? 60 : 48} fill={N.plaque} edge={N.nuit}>
            <View style={{ flex: 1 }}>
              <Text style={st.tipTitle}>{tip.title}</Text>
              {!!tip.corse && <Text style={st.tipCorse}>{tip.corse}</Text>}
              {!!tip.line && <Text style={[st.tipLine, tip.urgent && { color: N.rougeTexte }]} numberOfLines={1}>{tip.line}</Text>}
            </View>
          </Arrow>
        )}
      </View>

      {menu && (
        <View
          {...({ onMouseEnter: keep, onMouseLeave: closeMenuSoon } as any)}
          pointerEvents={menuOpen ? 'auto' : 'none'}
          style={[
            st.volet,
            { opacity: menuOpen ? 1 : 0, transform: [{ translateX: menuOpen ? 0 : -10 }] },
            { transitionProperty: 'opacity, transform', transitionDuration: menuOpen ? '160ms' : '120ms' } as any,
          ]}
        >
          <Text style={st.voletTitle}>Menu</Text>
          <Text style={st.voletSub}>{nav.name} · {nav.roleLabel}</Text>
          <View style={st.hanging}>
            {visible(menu).map((leaf: NavLeaf, i) => {
              const on = nav.activeLeaf?.key === leaf.key;
              const n = nav.countOf(leaf);
              return (
                <View key={leaf.key}>
                  {i > 0 && (
                    <View style={st.chains}>
                      <View style={st.chain} />
                      <View style={st.chain} />
                    </View>
                  )}
                  <Pressable onPress={() => go(leaf.href)} accessibilityRole="link" accessibilityState={{ selected: on }}>
                    {({ hovered }: any) => (
                      <View style={[{ transform: [{ translateX: hovered && !on ? 4 : 0 }] }, { transitionProperty: 'transform', transitionDuration: '160ms' } as any]}>
                        <Arrow height={54} fill={on ? N.nuit : N.plaque} edge={N.nuit}>
                          <MaterialCommunityIcons name={leaf.icon as any} size={19} color={on ? N.fenetre : N.encre} />
                          <View style={{ flex: 1 }}>
                            <Text style={[st.rowLabel, on && { color: '#FFFFFF' }]}>{leaf.label}</Text>
                            <Text style={[st.rowHint, on && { color: N.fenetre }]} numberOfLines={1}>
                              {n > 0 && leaf.badge ? BADGE_LABELS[leaf.badge](n) : leaf.hint}
                            </Text>
                          </View>
                          {n > 0 && <Text style={[st.rowCount, on && { color: N.fenetre }]}>{n}</Text>}
                        </Arrow>
                      </View>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
          <Pressable onPress={nav.signOut} style={({ hovered }: any) => [st.logout, hovered && { backgroundColor: '#F1ECDF' }]}>
            <MaterialCommunityIcons name="logout" size={17} color={N.doux} />
            <Text style={st.logoutText}>Se déconnecter</Text>
          </Pressable>
          <Text style={st.voletFoot}>Saison {season.year} · Ctrl K pour tout chercher</Text>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  root: { width: RAIL, zIndex: 50 },
  rail: { flex: 1, alignItems: 'center', paddingTop: 16, paddingBottom: 14 },
  pole: { position: 'absolute', left: RAIL / 2 - 1.5, width: 3, top: 140, bottom: 120, backgroundColor: 'rgba(174,185,205,0.14)', borderRadius: 2 },
  moonWrap: { alignItems: 'center', marginBottom: 16 },
  moon: { width: 26, height: 26, borderRadius: 13, backgroundColor: N.lune, boxShadow: '0 0 16px rgba(244,235,208,0.45)' } as any,
  brand: { fontFamily: FONTS.stubSerif, fontSize: 14, letterSpacing: 2.5, color: N.lune, marginTop: 6 },
  searchBtn: { width: 56, height: 46, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(174,185,205,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 18, backgroundColor: N.nuit },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 8.5, color: N.pale, marginTop: 1, letterSpacing: 0.3 },
  windows: { gap: 6, alignItems: 'center' },
  sep: { width: 28, height: 1, backgroundColor: 'rgba(174,185,205,0.25)', marginVertical: 6 },
  slot: { alignItems: 'center', width: RAIL, paddingVertical: 3, cursor: 'pointer' as any },
  window: { width: 46, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#152A4D', borderWidth: 1, borderColor: 'rgba(174,185,205,0.18)' },
  windowLit: { backgroundColor: N.fenetre, borderColor: N.fenetre, boxShadow: '0 0 20px rgba(232,207,122,0.55), 0 0 2px rgba(232,207,122,0.9)' } as any,
  windowHover: { backgroundColor: '#2B3550', borderColor: 'rgba(232,207,122,0.5)' },
  windowLabel: { fontFamily: FONTS.readableBold, fontSize: 10.5, color: N.pale, marginTop: 4, maxWidth: RAIL - 4 },
  badge: { position: 'absolute', top: -6, right: -8, minWidth: 19, height: 19, borderRadius: 10, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, borderWidth: 2, borderColor: N.nuit },
  badgeText: { fontFamily: FONTS.readableBold, fontSize: 10, color: N.nuit, fontVariant: ['tabular-nums'] },
  plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(244,235,208,0.6)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 14, color: N.lune },
  tip: { position: 'absolute', left: RAIL - 6, width: 250, zIndex: 60, filter: 'drop-shadow(0 6px 14px rgba(15,34,64,0.25))' } as any,
  tipTitle: { fontFamily: FONTS.readableBold, fontSize: 15, color: N.encre, lineHeight: 18 },
  tipCorse: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: N.corse, lineHeight: 15 },
  tipLine: { fontFamily: FONTS.readable, fontSize: 12, color: N.doux, lineHeight: 15 },
  volet: {
    position: 'absolute', left: RAIL, top: 0, bottom: 0, width: VOLET, backgroundColor: N.papier,
    paddingHorizontal: 22, paddingTop: 26, boxShadow: '12px 0 40px rgba(15,34,64,0.22)',
  } as any,
  voletTitle: { fontFamily: FONTS.stubSerif, fontSize: 34, color: N.encre, lineHeight: 38 },
  voletSub: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 13, color: N.corse, marginTop: 2 },
  hanging: { marginTop: 22 },
  chains: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, height: 8 },
  chain: { width: 1.5, height: 8, backgroundColor: '#9A9184' },
  rowLabel: { fontFamily: FONTS.readableBold, fontSize: 15, color: N.encre },
  rowHint: { fontFamily: FONTS.readable, fontSize: 12, color: N.doux, marginTop: 1 },
  rowCount: { fontFamily: FONTS.readableBold, fontSize: 16, color: N.encre, fontVariant: ['tabular-nums'] },
  logout: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22, paddingHorizontal: 10, height: 40, borderRadius: 8, alignSelf: 'flex-start' },
  logoutText: { fontFamily: FONTS.readableBold, fontSize: 14, color: N.doux },
  voletFoot: { position: 'absolute', left: 22, bottom: 18, fontFamily: FONTS.readable, fontSize: 12, color: '#9AA1AC' },
});
