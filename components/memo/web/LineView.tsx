import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Memo } from '@/types';
import { MemoViewProps, PRIORITY_ACCENT, PRIORITY_LABELS, ago, byPriority } from './model';

const SWAY = [-1.5, 1, -0.6, 1.6, -1.2, 0.7];

function Card({ m, i, onDone, onDelete }: { m: Memo; i: number; onDone: () => void; onDelete: () => void }) {
  return (
    <View style={st.hang}>
      <View style={st.peg}><View style={st.pegSpring} /></View>
      <Pressable style={({ hovered }: any) => [st.card, { transform: [{ rotate: `${hovered ? 0 : SWAY[i % SWAY.length]}deg` }] }, { transformOrigin: 'top center', transitionProperty: 'transform', transitionDuration: '220ms' } as any]}>
        {({ hovered }: any) => (
          <>
            <View style={[st.band, { backgroundColor: PRIORITY_ACCENT[m.priority] }]} />
            <Text style={st.text}>{m.text}</Text>
            <View style={st.foot}>
              <Text style={st.when}>{ago(m.created_at)}</Text>
              <View style={[st.actions, { opacity: hovered ? 1 : 0.85 }]}>
                <Pressable onPress={onDelete} style={st.iconBtn} accessibilityLabel="Supprimer la note">
                  <MaterialCommunityIcons name="trash-can-outline" size={16} color="#6B6355" />
                </Pressable>
                <Pressable onPress={onDone} style={st.doneBtn} accessibilityLabel="Marquer comme fait">
                  <MaterialCommunityIcons name="check" size={15} color="#FFFFFF" />
                  <Text style={st.doneText}>Fait</Text>
                </Pressable>
              </View>
            </View>
          </>
        )}
      </Pressable>
    </View>
  );
}

export function LineView({ pending, done, onDone, onUndo, onDelete }: MemoViewProps) {
  const groups = byPriority(pending);
  return (
    <View style={st.wrap}>
      {pending.length === 0 && <Text style={st.empty}>Rien sur le fil. Ajoute une note au-dessus.</Text>}
      {groups.filter((g) => g.items.length > 0).map((g) => (
        <View key={g.priority} style={st.lineBlock}>
          <View style={st.lineHead}>
            <Text style={[st.lineLabel, { color: PRIORITY_ACCENT[g.priority] }]}>{PRIORITY_LABELS[g.priority]}</Text>
            <Text style={st.lineCount}>{g.items.length}</Text>
          </View>
          <View>
            <View style={st.rope} />
            <View style={st.cards}>
              {g.items.map((m, i) => <Card key={m.id} m={m} i={i} onDone={() => onDone(m)} onDelete={() => onDelete(m)} />)}
            </View>
          </View>
        </View>
      ))}

      {done.length > 0 && (
        <View style={st.basket}>
          <View style={st.basketHead}>
            <MaterialCommunityIcons name="basket-outline" size={20} color="#6E5532" />
            <Text style={st.basketTitle}>Dans le panier · fait récemment</Text>
          </View>
          <View style={st.chips}>
            {done.slice(0, 16).map((m) => (
              <Pressable key={m.id} onPress={() => onUndo(m)} style={({ hovered }: any) => [st.chip, hovered && { backgroundColor: '#FFFDF8' }]} accessibilityLabel={`Remettre « ${m.text} » sur le fil`}>
                <Text style={st.chipText} numberOfLines={1}>{m.text}</Text>
                <MaterialCommunityIcons name="undo-variant" size={14} color="#8A7355" />
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 14, gap: 26 },
  empty: { fontFamily: FONTS.readable, fontSize: 15, color: '#6B6355', textAlign: 'center', marginTop: 60 },
  lineBlock: { gap: 4 },
  lineHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  lineLabel: { fontFamily: FONTS.stubSerif, fontSize: 26 },
  lineCount: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#8A8272' },
  rope: { position: 'absolute', left: -24, right: -24, top: 9, height: 2, backgroundColor: '#9C8462', borderRadius: 1 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, rowGap: 18 },
  hang: { width: 230, alignItems: 'center' },
  peg: { width: 12, height: 26, backgroundColor: '#C9A06B', borderRadius: 2, zIndex: 2, alignItems: 'center', boxShadow: '0 1px 2px rgba(60,40,20,0.35)' } as any,
  pegSpring: { width: 14, height: 3, backgroundColor: '#8B8F94', marginTop: 9, borderRadius: 1 },
  card: { width: 230, marginTop: -10, backgroundColor: '#FFFDF8', borderRadius: 4, padding: 14, paddingTop: 16, minHeight: 120, boxShadow: '0 6px 14px rgba(42,36,24,0.14), 0 1px 2px rgba(42,36,24,0.1)' } as any,
  band: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  text: { fontFamily: FONTS.readable, fontSize: 15, color: '#2A2418', lineHeight: 21, flex: 1 },
  foot: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  when: { flex: 1, fontFamily: FONTS.readable, fontSize: 11.5, color: '#8A8272' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  iconBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  doneBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1E7A78', borderRadius: 16, paddingHorizontal: 10, height: 30 },
  doneText: { fontFamily: FONTS.readableBold, fontSize: 12, color: '#FFFFFF' },
  basket: { backgroundColor: '#E6D3AE', borderRadius: 14, padding: 16, gap: 10, borderWidth: 2, borderColor: '#CDB48A', borderStyle: 'dashed' },
  basketHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  basketTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#6E5532' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 260, backgroundColor: 'rgba(255,253,248,0.6)', borderRadius: 14, paddingHorizontal: 10, height: 28 },
  chipText: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#8A7355', textDecorationLine: 'line-through', flexShrink: 1 },
});
