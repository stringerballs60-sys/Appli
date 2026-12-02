import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { BADGE_LABELS, NavLeaf, fold } from './model';
import { Nav } from './useNav';

const INK = '#0F2240';
const SOFT = '#5B6472';
const GOLD = '#C9A227';

export function CommandPalette({ nav, onClose }: { nav: Nav; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [index, setIndex] = useState(0);
  const input = useRef<TextInput>(null);

  const groups = useMemo(() => {
    const match = (l: NavLeaf, section?: string) => {
      if (!q.trim()) return true;
      return fold(`${l.label} ${l.hint} ${section ?? ''}`).includes(fold(q.trim()));
    };
    const pages = nav.sections.flatMap((s) => s.leaves.filter((l) => match(l, `${s.label} ${s.corse}`)).map((l) => ({ leaf: l, section: s.label })));
    const footer = nav.footer.filter((l) => match(l)).map((l) => ({ leaf: l, section: 'Compte' }));
    const actions = nav.actions.filter((l) => match(l)).map((l) => ({ leaf: l, section: 'Action' }));
    return { pages: [...pages, ...footer], actions };
  }, [q, nav.sections, nav.footer, nav.actions]);

  const flat = [...groups.actions, ...groups.pages];
  const ordered = q.trim() ? flat : [...groups.pages, ...groups.actions];

  useEffect(() => { setIndex(0); }, [q]);
  useEffect(() => { setTimeout(() => input.current?.focus(), 10); }, []);

  const choose = (leaf: NavLeaf) => {
    onClose();
    nav.go(leaf.href);
  };

  const onKey = (e: any) => {
    const k = e.nativeEvent.key;
    if (k === 'ArrowDown') { e.preventDefault?.(); setIndex((i) => Math.min(ordered.length - 1, i + 1)); }
    else if (k === 'ArrowUp') { e.preventDefault?.(); setIndex((i) => Math.max(0, i - 1)); }
    else if (k === 'Enter' && ordered[index]) choose(ordered[index].leaf);
    else if (k === 'Escape') onClose();
  };

  return (
    <View style={st.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
      <View style={st.box} accessibilityRole="search">
        <View style={st.inputRow}>
          <MaterialCommunityIcons name="magnify" size={20} color={SOFT} />
          <TextInput
            ref={input}
            value={q}
            onChangeText={setQ}
            onKeyPress={onKey}
            placeholder="Aller à… (calendrier, tâches, nouvelle réservation)"
            placeholderTextColor="#9AA1AC"
            style={[st.input, { outlineStyle: 'none' } as any]}
            accessibilityLabel="Rechercher une page ou une action"
          />
          <Text style={st.kbd}>Échap</Text>
        </View>
        <View style={st.list}>
          {ordered.length === 0 && <Text style={st.empty}>Rien ne correspond à « {q} ».</Text>}
          {ordered.map(({ leaf, section }, i) => {
            const n = nav.countOf(leaf);
            const on = i === index;
            return (
              <Pressable
                key={leaf.key}
                onPress={() => choose(leaf)}
                onHoverIn={() => setIndex(i)}
                style={[st.item, on && st.itemOn]}
              >
                <MaterialCommunityIcons name={leaf.icon as any} size={18} color={on ? INK : SOFT} />
                <View style={{ flex: 1 }}>
                  <Text style={st.itemLabel}>{leaf.label}</Text>
                  <Text style={st.itemHint} numberOfLines={1}>
                    {n > 0 && leaf.badge ? BADGE_LABELS[leaf.badge](n) : leaf.hint}
                  </Text>
                </View>
                <Text style={[st.section, section === 'Action' && { color: GOLD }]}>{section}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={st.foot}>
          <Text style={st.footText}>↑ ↓ pour choisir · Entrée pour ouvrir · Ctrl K partout</Text>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,34,64,0.35)', alignItems: 'center', paddingTop: 110, zIndex: 100 },
  box: {
    width: 560, maxWidth: '92%', backgroundColor: '#FFFDF8', borderRadius: 14, overflow: 'hidden',
    boxShadow: '0 24px 60px rgba(15,34,64,0.28), 0 2px 6px rgba(15,34,64,0.12)',
  } as any,
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, height: 56, borderBottomWidth: 1, borderBottomColor: '#ECE7DC' },
  input: { flex: 1, fontFamily: FONTS.readable, fontSize: 16, color: INK, height: 40 },
  kbd: { fontFamily: FONTS.readableBold, fontSize: 11, color: SOFT, borderWidth: 1, borderColor: '#DAD4C6', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  list: { paddingVertical: 6, maxHeight: 420, overflow: 'scroll' as any },
  empty: { fontFamily: FONTS.readable, color: SOFT, padding: 18 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 9, cursor: 'pointer' as any },
  itemOn: { backgroundColor: 'rgba(201,162,39,0.14)' },
  itemLabel: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK },
  itemHint: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT, marginTop: 1 },
  section: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#9AA1AC', textTransform: 'uppercase', letterSpacing: 0.6 },
  foot: { borderTopWidth: 1, borderTopColor: '#ECE7DC', paddingHorizontal: 18, paddingVertical: 10 },
  footText: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT },
});
