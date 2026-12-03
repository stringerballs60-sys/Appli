import { ReactNode, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { BADGE_LABELS, NavSection, URGENT_BADGES } from './model';
import { Nav } from './useNav';

const N = {
  nuit: '#0F2240',
  nuitHaut: '#0B1A33',
  nuitBas: '#1B3460',
  fenetre: '#E8CF7A',
  lune: '#F4EBD0',
  pale: '#AEB9CD',
  plaque: '#FBFAF6',
  encre: '#0F2240',
  corse: '#8A6A4A',
  doux: '#5B6472',
  rouge: '#E06060',
  rougeTexte: '#C03A3A',
};
const RAIL = 82;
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

type Tip = { key: string; top: number; title: string; corse?: string; line?: string; urgent?: boolean; fromBottom?: boolean };

export function NightRailNav({ nav }: { nav: Nav }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const slots = useRef<Record<string, number>>({});
  const groupsY = useRef<Record<string, number>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setTip(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (href: string) => {
    setTip(null);
    nav.go(href);
  };

  const visible = (s: NavSection) => s.leaves.filter((l) => !l.hidden);
  const places = nav.sections.filter((s) => !s.more);
  const more = nav.sections.filter((s) => s.more);

  const tipFor = (s: NavSection): Tip => {
    const lead = visible(s)[0] ?? s.leaves[0];
    const n = nav.countOf(lead);
    return {
      key: s.key,
      top: (groupsY.current[s.more ? 'more' : 'main'] ?? 0) + (slots.current[s.key] ?? 0),
      title: s.label,
      corse: s.corse,
      line: n > 0 && lead.badge ? BADGE_LABELS[lead.badge](n) : lead.hint,
      urgent: !!lead.badge && URGENT_BADGES.includes(lead.badge) && n > 0,
    };
  };

  const windowFor = (s: NavSection) => {
    const total = nav.sectionCount(s.leaves);
    const urgent = visible(s).some((l) => l.badge && URGENT_BADGES.includes(l.badge) && nav.countOf(l) > 0);
    const lit = nav.activeSection?.key === s.key;
    const hover = tip?.key === s.key;
    return (
      <Pressable
        key={s.key}
        onLayout={(e) => { slots.current[s.key] = e.nativeEvent.layout.y; }}
        onPress={() => go((visible(s)[0] ?? s.leaves[0]).href)}
        onHoverIn={() => setTip(tipFor(s))}
        onHoverOut={() => setTip(null)}
        onFocus={() => setTip(tipFor(s))}
        onBlur={() => setTip(null)}
        accessibilityRole="link"
        accessibilityState={{ selected: lit }}
        accessibilityLabel={`${s.label}${total ? `, ${total}` : ''}`}
        style={st.slot}
      >
        {({ pressed }: any) => (
          <>
            <View
              style={[
                s.more ? st.windowSmall : st.window,
                lit && st.windowLit,
                hover && !lit && st.windowHover,
                pressed && { transform: [{ scale: 0.95 }] },
                { transitionProperty: 'background-color, box-shadow, transform', transitionDuration: '180ms' } as any,
              ]}
            >
              <MaterialCommunityIcons name={s.icon as any} size={s.more ? 18 : 21} color={lit ? N.nuit : N.pale} />
              {total > 0 && (
                <View style={[st.badge, urgent && { backgroundColor: N.rouge }, lit && { backgroundColor: N.nuit }]}>
                  <Text style={[st.badgeText, lit && { color: N.fenetre }]}>{total}</Text>
                </View>
              )}
            </View>
            <Text style={[st.windowLabel, s.more && st.windowLabelSmall, lit && { color: N.fenetre }]} numberOfLines={1}>{s.label}</Text>
          </>
        )}
      </Pressable>
    );
  };

  return (
    <View style={st.root} role="navigation">
      <LinearGradient colors={[N.nuitHaut, N.nuit, N.nuitBas]} style={st.rail}>
        <View style={st.pole} />
        <View style={st.moonWrap}>
          <View style={st.moon} />
          <Text style={st.brand}>KAZA</Text>
        </View>

        <View style={st.windows} onLayout={(e) => { groupsY.current.main = e.nativeEvent.layout.y; }}>
          {places.map(windowFor)}
        </View>

        {more.length > 0 && (
          <>
            <View style={st.sep} />
            <View style={st.windows} onLayout={(e) => { groupsY.current.more = e.nativeEvent.layout.y; }}>
              {more.map(windowFor)}
            </View>
          </>
        )}

        <View style={{ flex: 1 }} />

        {nav.role === 'manager' && (
          <Pressable
            onPress={() => go('/reservations/new')}
            onHoverIn={() => setTip({ key: 'plus', top: 0, fromBottom: true, title: 'Nouvelle réservation', line: 'Ouvre le formulaire de réservation' })}
            onHoverOut={() => setTip(null)}
            style={({ pressed }: any) => [st.plus, pressed && { transform: [{ scale: 0.95 }] }]}
            accessibilityLabel="Nouvelle réservation"
          >
            <MaterialCommunityIcons name="plus" size={22} color={N.nuit} />
          </Pressable>
        )}
        <Pressable
          onPress={nav.signOut}
          onHoverIn={() => setTip({ key: 'me', top: 0, fromBottom: true, title: nav.name, corse: nav.roleLabel, line: 'Clic pour se déconnecter' })}
          onHoverOut={() => setTip(null)}
          style={({ hovered }: any) => [st.avatar, hovered && { borderColor: N.fenetre }]}
          accessibilityLabel={`${nav.name}, ${nav.roleLabel}. Se déconnecter`}
        >
          <Text style={st.avatarText}>{nav.name.slice(0, 1).toUpperCase()}</Text>
        </Pressable>
      </LinearGradient>

      <View
        pointerEvents="none"
        style={[
          st.tip,
          tip?.fromBottom ? { bottom: tip.key === 'me' ? 6 : 52 } : { top: (tip?.top ?? 0) + 2 },
          { opacity: tip ? 1 : 0, transform: [{ translateX: tip ? 0 : -8 }] },
          { transitionProperty: 'opacity, transform', transitionDuration: '140ms' } as any,
        ]}
      >
        {tip && (
          <Arrow height={tip.corse && tip.line ? 60 : 48} fill={N.plaque} edge={N.nuit}>
            <View style={{ flex: 1 }}>
              <Text style={st.tipTitle}>{tip.title}</Text>
              {!!tip.corse && <Text style={st.tipCorse}>{tip.corse}</Text>}
              {!!tip.line && <Text style={[st.tipLine, tip.urgent && { color: N.rougeTexte }]} numberOfLines={1}>{tip.line}</Text>}
            </View>
          </Arrow>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { width: RAIL, zIndex: 50 },
  rail: { flex: 1, alignItems: 'center', paddingTop: 16, paddingBottom: 14 },
  pole: { position: 'absolute', left: RAIL / 2 - 1.5, width: 3, top: 90, bottom: 120, backgroundColor: 'rgba(174,185,205,0.14)', borderRadius: 2 },
  moonWrap: { alignItems: 'center', marginBottom: 20 },
  moon: { width: 26, height: 26, borderRadius: 13, backgroundColor: N.lune, boxShadow: '0 0 16px rgba(244,235,208,0.45)' } as any,
  brand: { fontFamily: FONTS.stubSerif, fontSize: 14, letterSpacing: 2.5, color: N.lune, marginTop: 6 },
  windows: { gap: 4, alignItems: 'center' },
  sep: { width: 28, height: 1, backgroundColor: 'rgba(174,185,205,0.3)', marginVertical: 10 },
  slot: { alignItems: 'center', width: RAIL, paddingVertical: 3, cursor: 'pointer' as any },
  window: { width: 46, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#152A4D', borderWidth: 1, borderColor: 'rgba(174,185,205,0.18)' },
  windowSmall: { width: 40, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#152A4D', borderWidth: 1, borderColor: 'rgba(174,185,205,0.18)' },
  windowLit: { backgroundColor: N.fenetre, borderColor: N.fenetre, boxShadow: '0 0 20px rgba(232,207,122,0.55), 0 0 2px rgba(232,207,122,0.9)' } as any,
  windowHover: { backgroundColor: '#2B3550', borderColor: 'rgba(232,207,122,0.5)' },
  windowLabel: { fontFamily: FONTS.readableBold, fontSize: 10.5, color: N.pale, marginTop: 4, maxWidth: RAIL - 4 },
  windowLabelSmall: { fontSize: 10, marginTop: 3 },
  badge: { position: 'absolute', top: -6, right: -8, minWidth: 19, height: 19, borderRadius: 10, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, borderWidth: 2, borderColor: N.nuit },
  badgeText: { fontFamily: FONTS.readableBold, fontSize: 10, color: N.nuit, fontVariant: ['tabular-nums'] },
  plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', marginBottom: 12, marginTop: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(244,235,208,0.6)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 14, color: N.lune },
  tip: { position: 'absolute', left: RAIL - 6, width: 250, zIndex: 60, filter: 'drop-shadow(0 6px 14px rgba(15,34,64,0.25))' } as any,
  tipTitle: { fontFamily: FONTS.readableBold, fontSize: 15, color: N.encre, lineHeight: 18 },
  tipCorse: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: N.corse, lineHeight: 15 },
  tipLine: { fontFamily: FONTS.readable, fontSize: 12, color: N.doux, lineHeight: 15 },
});
