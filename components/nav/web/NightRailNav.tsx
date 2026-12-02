import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { getCurrentSeason } from '@/constants/season';
import { BADGE_LABELS, NavLeaf, URGENT_BADGES } from './model';
import { Nav } from './useNav';

const N = {
  nuit: '#0F2240',
  nuitHaut: '#0B1A33',
  nuitBas: '#1B3460',
  fenetre: '#E8CF7A',
  lune: '#F4EBD0',
  pale: '#AEB9CD',
  papier: '#FFFDF8',
  encre: '#0F2240',
  doux: '#5B6472',
  rouge: '#E06060',
};
const RAIL = 78;
const VOLET = 280;

type Panel = { key: string; title: string; corse?: string; leaves: NavLeaf[]; account?: boolean };

export function NightRailNav({ nav, onSearch }: { nav: Nav; onSearch: () => void }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const season = getCurrentSeason();

  const show = (p: Panel) => {
    if (timer.current) clearTimeout(timer.current);
    setPanel(p);
    setOpen(true);
  };
  const hideSoon = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 180);
  };
  const keep = () => { if (timer.current) clearTimeout(timer.current); };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    nav.go(href);
  };

  const accountPanel: Panel = { key: 'account', title: nav.name, corse: nav.roleLabel, leaves: nav.footer, account: true };

  return (
    <View style={st.root} role="navigation">
      <LinearGradient colors={[N.nuitHaut, N.nuit, N.nuitBas]} style={st.rail}>
        <View style={st.moonWrap}>
          <View style={st.moon} />
          <Text style={st.brand}>KAZA</Text>
        </View>

        <Pressable onPress={onSearch} style={st.searchBtn} accessibilityLabel="Aller à une page, Ctrl K" onHoverIn={hideSoon}>
          <MaterialCommunityIcons name="magnify" size={20} color={N.pale} />
          <Text style={st.kbd}>Ctrl K</Text>
        </Pressable>

        <View style={st.windows}>
          {nav.sections.map((s) => {
            const active = nav.activeSection?.key === s.key;
            const total = nav.sectionCount(s.leaves);
            const urgent = s.leaves.some((l) => l.badge && URGENT_BADGES.includes(l.badge) && nav.countOf(l) > 0);
            const label = s.leaves.length === 1 ? s.leaves[0].label : s.label;
            return (
              <Pressable
                key={s.key}
                onPress={() => go(s.leaves[0].href)}
                onHoverIn={() => show({ key: s.key, title: label, corse: s.corse, leaves: s.leaves })}
                onHoverOut={hideSoon}
                onFocus={() => show({ key: s.key, title: label, corse: s.corse, leaves: s.leaves })}
                accessibilityRole="link"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                style={st.slot}
              >
                {({ pressed }: any) => (
                  <>
                    <View
                      style={[
                        st.window,
                        active && st.windowLit,
                        open && panel?.key === s.key && !active && st.windowHover,
                        pressed && { transform: [{ scale: 0.95 }] },
                        { transitionProperty: 'background-color, box-shadow, transform', transitionDuration: '180ms' } as any,
                      ]}
                    >
                      <MaterialCommunityIcons name={s.icon as any} size={21} color={active ? N.nuit : N.pale} />
                      {total > 0 && (
                        <View style={[st.badge, urgent && { backgroundColor: N.rouge }, active && { backgroundColor: N.nuit }]}>
                          <Text style={[st.badgeText, active && { color: N.fenetre }]}>{total}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[st.windowLabel, active && { color: N.fenetre }]} numberOfLines={1}>{s.label}</Text>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={{ flex: 1 }} />

        {nav.role === 'manager' && (
          <Pressable onPress={() => go('/reservations/new')} style={st.plus} accessibilityLabel="Nouvelle réservation" onHoverIn={hideSoon}>
            <MaterialCommunityIcons name="plus" size={22} color={N.nuit} />
          </Pressable>
        )}
        <Pressable
          onPress={() => go('/settings')}
          onHoverIn={() => show(accountPanel)}
          onHoverOut={hideSoon}
          style={st.avatar}
          accessibilityLabel="Compte et réglages"
        >
          <Text style={st.avatarText}>{nav.name.slice(0, 1).toUpperCase()}</Text>
        </Pressable>
      </LinearGradient>

      <View
        {...({ onMouseEnter: keep, onMouseLeave: hideSoon } as any)}
        pointerEvents={open ? 'auto' : 'none'}
        style={[
          st.volet,
          { opacity: open ? 1 : 0, transform: [{ translateX: open ? 0 : -10 }] },
          { transitionProperty: 'opacity, transform', transitionDuration: open ? '160ms' : '120ms' } as any,
        ]}
      >
        {panel && (
          <>
            <Text style={st.voletTitle}>{panel.title}</Text>
            {!!panel.corse && <Text style={st.voletCorse}>{panel.corse}</Text>}
            <View style={st.voletList}>
              {panel.leaves.map((leaf) => {
                const on = nav.activeLeaf?.key === leaf.key;
                const n = nav.countOf(leaf);
                const urgent = !!leaf.badge && URGENT_BADGES.includes(leaf.badge) && n > 0;
                return (
                  <Pressable key={leaf.key} onPress={() => go(leaf.href)} style={({ hovered }: any) => [st.row, (on || hovered) && st.rowOn]}>
                    <View style={[st.rowIcon, on && { backgroundColor: N.fenetre }]}>
                      <MaterialCommunityIcons name={leaf.icon as any} size={18} color={N.encre} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={st.rowLabel}>{leaf.label}</Text>
                      <Text style={[st.rowHint, urgent && { color: '#C03A3A' }]}>
                        {n > 0 && leaf.badge ? BADGE_LABELS[leaf.badge](n) : leaf.hint}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
              {panel.account && (
                <Pressable onPress={nav.signOut} style={({ hovered }: any) => [st.row, hovered && st.rowOn]}>
                  <View style={st.rowIcon}><MaterialCommunityIcons name="logout" size={18} color={N.doux} /></View>
                  <Text style={[st.rowLabel, { color: N.doux }]}>Se déconnecter</Text>
                </Pressable>
              )}
            </View>
            {panel.key === 'stays' && nav.role === 'manager' && (
              <View style={st.voletActions}>
                <Pressable onPress={() => go('/reservations/new')} style={st.voletBtn}><Text style={st.voletBtnText}>+ Réservation</Text></Pressable>
                <Pressable onPress={() => go('/reservations/block')} style={st.voletBtnGhost}><Text style={st.voletBtnGhostText}>Bloquer des dates</Text></Pressable>
              </View>
            )}
            <Text style={st.voletFoot}>Saison {season.year} · Ctrl K pour tout chercher</Text>
          </>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { width: RAIL, zIndex: 50 },
  rail: { flex: 1, alignItems: 'center', paddingTop: 16, paddingBottom: 14 },
  moonWrap: { alignItems: 'center', marginBottom: 16 },
  moon: { width: 26, height: 26, borderRadius: 13, backgroundColor: N.lune, boxShadow: '0 0 16px rgba(244,235,208,0.45)' } as any,
  brand: { fontFamily: FONTS.stubSerif, fontSize: 14, letterSpacing: 2.5, color: N.lune, marginTop: 6 },
  searchBtn: { width: 54, height: 46, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(174,185,205,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 8.5, color: N.pale, marginTop: 1, letterSpacing: 0.3 },
  windows: { gap: 6, alignItems: 'center' },
  slot: { alignItems: 'center', width: RAIL, paddingVertical: 3, cursor: 'pointer' as any },
  window: { width: 46, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(174,185,205,0.16)' },
  windowLit: { backgroundColor: N.fenetre, borderColor: N.fenetre, boxShadow: '0 0 20px rgba(232,207,122,0.55), 0 0 2px rgba(232,207,122,0.9)' } as any,
  windowHover: { backgroundColor: 'rgba(232,207,122,0.16)', borderColor: 'rgba(232,207,122,0.45)' },
  windowLabel: { fontFamily: FONTS.readableBold, fontSize: 10.5, color: N.pale, marginTop: 4, maxWidth: RAIL - 6 },
  badge: { position: 'absolute', top: -6, right: -8, minWidth: 19, height: 19, borderRadius: 10, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, borderWidth: 2, borderColor: N.nuit },
  badgeText: { fontFamily: FONTS.readableBold, fontSize: 10, color: N.nuit, fontVariant: ['tabular-nums'] },
  plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: N.fenetre, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(244,235,208,0.6)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 14, color: N.lune },
  volet: {
    position: 'absolute', left: RAIL, top: 0, bottom: 0, width: VOLET, backgroundColor: N.papier,
    paddingHorizontal: 22, paddingTop: 26, boxShadow: '12px 0 40px rgba(15,34,64,0.22)',
  } as any,
  voletTitle: { fontFamily: FONTS.stubSerif, fontSize: 32, color: N.encre, lineHeight: 36 },
  voletCorse: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 13, color: '#8A6A4A', marginTop: 2 },
  voletList: { marginTop: 18, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 10, marginHorizontal: -8 },
  rowOn: { backgroundColor: 'rgba(232,207,122,0.18)' },
  rowIcon: { width: 34, height: 34, borderRadius: 8, backgroundColor: '#F1ECDF', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { fontFamily: FONTS.readableBold, fontSize: 15, color: N.encre },
  rowHint: { fontFamily: FONTS.readable, fontSize: 12.5, color: N.doux, marginTop: 1 },
  voletActions: { flexDirection: 'row', gap: 8, marginTop: 18 },
  voletBtn: { backgroundColor: N.encre, borderRadius: 8, paddingHorizontal: 12, height: 36, justifyContent: 'center' },
  voletBtnText: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#FFFFFF' },
  voletBtnGhost: { borderWidth: 1, borderColor: '#D6CFC2', borderRadius: 8, paddingHorizontal: 12, height: 36, justifyContent: 'center' },
  voletBtnGhostText: { fontFamily: FONTS.readableBold, fontSize: 13, color: N.encre },
  voletFoot: { position: 'absolute', left: 22, bottom: 18, fontFamily: FONTS.readable, fontSize: 12, color: '#9AA1AC' },
});
