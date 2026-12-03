import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Memo, MemoPriority } from '@/types';
import { MemoViewProps, PRIORITY_LABELS, ago } from './model';

const PAPER: Record<MemoPriority, string> = { urgent: '#FBE1D9', normal: '#FFF6D6', info: '#E2EDF6' };
const PIN: Record<MemoPriority, string> = { urgent: '#C0392B', normal: '#C9A227', info: '#3E6E9C' };
const TILTS = [-2.2, 1.4, -0.8, 2, -1.6, 0.9, -2.6, 1.8];
const ORDER: Record<MemoPriority, number> = { urgent: 0, normal: 1, info: 2 };

function Note({ m, i, onDone, onDelete }: { m: Memo; i: number; onDone: () => void; onDelete: () => void }) {
  return (
    <Pressable style={({ hovered }: any) => [st.note, { backgroundColor: PAPER[m.priority], transform: [{ rotate: `${hovered ? 0 : TILTS[i % TILTS.length]}deg` }, { translateY: hovered ? -3 : 0 }] }, { transitionProperty: 'transform', transitionDuration: '180ms' } as any]}>
      {({ hovered }: any) => (
        <>
          <View style={[st.pin, { backgroundColor: PIN[m.priority] }]} />
          {m.priority !== 'normal' && <Text style={[st.tag, { color: PIN[m.priority] }]}>{PRIORITY_LABELS[m.priority]}</Text>}
          <Text style={st.text}>{m.text}</Text>
          <View style={st.foot}>
            <Text style={st.when}>{ago(m.created_at)}</Text>
            <View style={[st.actions, { opacity: hovered ? 1 : 0.85 }]}>
              <Pressable onPress={onDelete} style={st.iconBtn} accessibilityLabel="Supprimer la note">
                <MaterialCommunityIcons name="trash-can-outline" size={17} color="#6B6355" />
              </Pressable>
              <Pressable onPress={onDone} style={st.doneBtn} accessibilityLabel="Marquer comme fait">
                <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                <Text style={st.doneText}>Fait</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </Pressable>
  );
}

export function CorkView({ pending, done, onDone, onUndo, onDelete }: MemoViewProps) {
  const sorted = [...pending].sort((a, b) => ORDER[a.priority] - ORDER[b.priority]);
  return (
    <View style={st.wrap}>
      <View style={st.board}>
        {sorted.length === 0 ? (
          <Text style={st.empty}>Le tableau est vide. Une idée, un truc à racheter ? Écris-le au-dessus.</Text>
        ) : (
          <View style={st.grid}>
            {sorted.map((m, i) => <Note key={m.id} m={m} i={i} onDone={() => onDone(m)} onDelete={() => onDelete(m)} />)}
          </View>
        )}
      </View>
      {done.length > 0 && (
        <View style={st.doneBox}>
          <Text style={st.doneTitle}>Décroché récemment</Text>
          <View style={st.chips}>
            {done.slice(0, 16).map((m) => (
              <Pressable key={m.id} onPress={() => onUndo(m)} style={({ hovered }: any) => [st.chip, hovered && { backgroundColor: '#FFFFFF' }]} accessibilityLabel={`Remettre « ${m.text} »`}>
                <Text style={st.chipText} numberOfLines={1}>{m.text}</Text>
                <MaterialCommunityIcons name="undo-variant" size={14} color="#8A8272" />
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 12, gap: 18 },
  board: { backgroundColor: '#1E3354', borderRadius: 14, padding: 28, minHeight: 360, borderWidth: 8, borderColor: '#13284A', boxShadow: 'inset 0 2px 14px rgba(5,12,28,0.45), 0 1px 2px rgba(15,34,64,0.1)' } as any,
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 22 },
  empty: { fontFamily: FONTS.readable, fontSize: 15, color: '#AEB9CD', textAlign: 'center', marginTop: 120 },
  note: { width: 220, minHeight: 150, padding: 16, paddingTop: 22, borderRadius: 2, boxShadow: '0 8px 16px rgba(3,10,24,0.45), 0 1px 2px rgba(3,10,24,0.3)' } as any,
  pin: { position: 'absolute', top: 7, left: '50%', marginLeft: -6, width: 12, height: 12, borderRadius: 6, boxShadow: '0 2px 2px rgba(0,0,0,0.35)' } as any,
  tag: { fontFamily: FONTS.readableBold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 4 },
  text: { fontFamily: FONTS.readable, fontSize: 15, color: '#2A2418', lineHeight: 21, flex: 1 },
  foot: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  when: { flex: 1, fontFamily: FONTS.readable, fontSize: 11.5, color: '#8A8272' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  iconBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  doneBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1E7A78', borderRadius: 16, paddingHorizontal: 10, height: 30 },
  doneText: { fontFamily: FONTS.readableBold, fontSize: 12, color: '#FFFFFF' },
  doneBox: { gap: 8 },
  doneTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#2A2418' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 260, backgroundColor: 'rgba(255,253,248,0.7)', borderRadius: 14, paddingHorizontal: 10, height: 28, borderWidth: 1, borderColor: '#E1D8C6' },
  chipText: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#8A8272', textDecorationLine: 'line-through', flexShrink: 1 },
});
