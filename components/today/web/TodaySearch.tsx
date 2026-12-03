import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FONTS } from '@/constants/typography';
import { CAL } from '@/components/calendar/web/tokens';
import { ChannelBadge } from '@/components/ui/ChannelBadge';
import { channelOf } from '@/constants/channels';
import { useReservations } from '@/hooks/useReservations';
import { useProperties } from '@/hooks/useProperties';
import { Property, Reservation } from '@/types';

const MAX = 8;
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dmy = (d: string) => format(parseISO(d), 'd MMM yyyy', { locale: fr });

type Hit = { kind: 'resa'; r: Reservation } | { kind: 'home'; p: Property };

export function TodaySearch({ today }: { today: string }) {
  const router = useRouter();
  const { data: reservations } = useReservations({ kind: 'stay' });
  const { data: properties } = useProperties();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const input = useRef<TextInput>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA'].includes(el.tagName)) return;
      if (e.key === '/') {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const hits = useMemo<Hit[]>(() => {
    const term = fold(q.trim());
    if (term.length < 2) return [];
    const homes: Hit[] = (properties ?? [])
      .filter((p) => fold(`${p.name} ${p.group_name ?? ''}`).includes(term))
      .slice(0, 3)
      .map((p) => ({ kind: 'home', p }));
    const rank = (r: Reservation) => (r.check_out >= today ? 0 : 1);
    const resas: Hit[] = (reservations ?? [])
      .filter((r) => fold(`${r.guest_name} ${r.property?.name ?? ''} ${r.guest_phone ?? ''} ${r.guest_email ?? ''}`).includes(term))
      .sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? a.check_in.localeCompare(b.check_in) : b.check_in.localeCompare(a.check_in)))
      .slice(0, MAX - homes.length)
      .map((r) => ({ kind: 'resa', r }));
    return [...resas, ...homes];
  }, [q, reservations, properties, today]);

  useEffect(() => { setIndex(0); }, [q]);

  const choose = (h: Hit) => {
    setOpen(false);
    setQ('');
    input.current?.blur();
    if (h.kind === 'resa') router.push(`/(app)/reservations/${h.r.id}` as any);
    else router.push(`/(app)/properties/${h.p.id}` as any);
  };

  const onKey = (e: any) => {
    const k = e.nativeEvent.key;
    if (k === 'ArrowDown') { e.preventDefault?.(); setIndex((i) => Math.min(hits.length - 1, i + 1)); }
    else if (k === 'ArrowUp') { e.preventDefault?.(); setIndex((i) => Math.max(0, i - 1)); }
    else if (k === 'Enter' && hits[index]) choose(hits[index]);
    else if (k === 'Escape') { setQ(''); setOpen(false); input.current?.blur(); }
  };

  const status = (r: Reservation) =>
    r.status === 'cancelled' ? 'annulée' : r.check_in <= today && r.check_out > today ? 'en séjour' : r.check_in > today ? 'à venir' : 'passée';

  return (
    <View style={st.wrap}>
      <View style={[st.field, open && st.fieldOn]}>
        <MaterialCommunityIcons name="magnify" size={18} color={open ? CAL.nuit : '#AEB9CD'} />
        <TextInput
          ref={input}
          value={q}
          onChangeText={(t) => { setQ(t); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyPress={onKey}
          placeholder="Chercher un voyageur, un logement…"
          placeholderTextColor={open ? '#8A93A3' : '#AEB9CD'}
          style={[st.input, { color: open ? CAL.nuit : CAL.blanc, outlineStyle: 'none' } as any]}
          accessibilityLabel="Chercher un voyageur, une réservation ou un logement"
        />
        {!open && <Text style={st.kbd}>/</Text>}
      </View>

      {open && q.trim().length >= 2 && (
        <View style={st.drop}>
          {hits.length === 0 ? (
            <Text style={st.empty}>Aucun voyageur ni logement pour « {q.trim()} ».</Text>
          ) : hits.map((h, i) => {
            const on = i === index;
            if (h.kind === 'home') {
              return (
                <Pressable key={`p${h.p.id}`} onPress={() => choose(h)} onHoverIn={() => setIndex(i)} style={[st.item, on && st.itemOn]}>
                  <View style={[st.swatch, { backgroundColor: h.p.color ?? CAL.brume }]}>
                    <MaterialCommunityIcons name="key-variant" size={14} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={st.main}>{h.p.name}</Text>
                    <Text style={st.sub}>Logement{h.p.group_name ? ` · ${h.p.group_name}` : ''}</Text>
                  </View>
                </Pressable>
              );
            }
            const r = h.r;
            const s = status(r);
            return (
              <Pressable key={r.id} onPress={() => choose(h)} onHoverIn={() => setIndex(i)} style={[st.item, on && st.itemOn]}>
                <View style={[st.dot, { backgroundColor: r.property?.color ?? CAL.brume }]} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={st.main} numberOfLines={1}>{r.guest_name}</Text>
                    <ChannelBadge channel={channelOf(r)} size={14} />
                  </View>
                  <Text style={st.sub} numberOfLines={1}>{r.property?.name} · {dmy(r.check_in)} → {dmy(r.check_out)}</Text>
                </View>
                <Text style={[st.status, s === 'en séjour' && { color: '#1E7A78' }, s === 'annulée' && { color: '#B4453A' }]}>{s}</Text>
              </Pressable>
            );
          })}
          <Text style={st.foot}>↑ ↓ pour choisir · Entrée pour ouvrir · / pour chercher</Text>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { width: 320, zIndex: 40 },
  field: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, borderRadius: 10, paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(174,185,205,0.25)' },
  fieldOn: { backgroundColor: '#FFFFFF', borderColor: '#E8CF7A' },
  input: { flex: 1, fontFamily: FONTS.readable, fontSize: 14, height: 38 },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#AEB9CD', borderWidth: 1, borderColor: 'rgba(174,185,205,0.4)', borderRadius: 4, paddingHorizontal: 6 },
  drop: {
    position: 'absolute', top: 46, left: 0, width: 420, backgroundColor: '#FFFDF8', borderRadius: 12, paddingVertical: 6, overflow: 'hidden',
    boxShadow: '0 18px 44px rgba(15,34,64,0.25), 0 2px 6px rgba(15,34,64,0.1)',
  } as any,
  empty: { fontFamily: FONTS.readable, fontSize: 13, color: '#5B6472', padding: 14 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8, cursor: 'pointer' as any },
  itemOn: { backgroundColor: 'rgba(201,162,39,0.14)' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  swatch: { width: 24, height: 24, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  main: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#0F2240', flexShrink: 1 },
  sub: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginTop: 1 },
  status: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#8A93A3', textTransform: 'uppercase', letterSpacing: 0.4 },
  foot: { fontFamily: FONTS.readable, fontSize: 11.5, color: '#8A93A3', paddingHorizontal: 14, paddingTop: 6, paddingBottom: 4, borderTopWidth: 1, borderTopColor: '#EEE8DC', marginTop: 4 },
});
