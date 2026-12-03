import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Memo } from '@/types';
import { MemoViewProps, PRIORITY_ACCENT, PRIORITY_LABELS, ago, byPriority } from './model';

const LINE = 40;

function Row({ m, checked, onToggle, onDelete }: { m: Memo; checked: boolean; onToggle: () => void; onDelete: () => void }) {
  return (
    <Pressable style={({ hovered }: any) => [st.row, hovered && { backgroundColor: 'rgba(15,34,64,0.03)' }]}>
      {({ hovered }: any) => (
        <>
          <Pressable onPress={onToggle} style={st.boxHit} accessibilityRole="checkbox" accessibilityState={{ checked }} accessibilityLabel={m.text}>
            <View style={[st.box, checked && st.boxOn]}>
              {checked && <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />}
            </View>
          </Pressable>
          <Text style={[st.text, checked && st.textDone]} numberOfLines={2}>{m.text}</Text>
          <Text style={st.when}>{checked && m.completed_at ? `fait ${ago(m.completed_at)}` : ago(m.created_at)}</Text>
          <Pressable onPress={onDelete} style={[st.del, { opacity: hovered ? 1 : 0 }]} accessibilityLabel="Supprimer la note">
            <MaterialCommunityIcons name="close" size={16} color="#8A8272" />
          </Pressable>
        </>
      )}
    </Pressable>
  );
}

export function NotebookView({ pending, done, onDone, onUndo, onDelete }: MemoViewProps) {
  const groups = byPriority(pending);
  return (
    <View style={st.wrap}>
      <View style={st.page}>
        <View style={st.spiral}>
          {Array.from({ length: 14 }).map((_, i) => <View key={i} style={st.ring} />)}
        </View>
        <View style={st.margin} />
        {pending.length === 0 && <Text style={st.empty}>Page blanche : rien à faire.</Text>}
        {groups.filter((g) => g.items.length > 0).map((g) => (
          <View key={g.priority}>
            <Text style={[st.section, { color: PRIORITY_ACCENT[g.priority] }]}>{PRIORITY_LABELS[g.priority]}</Text>
            {g.items.map((m) => <Row key={m.id} m={m} checked={false} onToggle={() => onDone(m)} onDelete={() => onDelete(m)} />)}
          </View>
        ))}
        {done.length > 0 && (
          <View>
            <Text style={[st.section, { color: '#8A8272' }]}>Fait récemment</Text>
            {done.slice(0, 12).map((m) => <Row key={m.id} m={m} checked onToggle={() => onUndo(m)} onDelete={() => onDelete(m)} />)}
          </View>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 12 },
  page: { maxWidth: 900, backgroundColor: '#FFFEFA', borderRadius: 6, paddingLeft: 96, paddingRight: 28, paddingVertical: 24, boxShadow: '0 1px 2px rgba(42,36,24,0.08), 0 10px 26px rgba(42,36,24,0.08)', backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${LINE - 1}px, #DCE6F0 ${LINE - 1}px, #DCE6F0 ${LINE}px)`, backgroundPosition: '0 24px' } as any,
  spiral: { position: 'absolute', left: 14, top: 20, bottom: 20, justifyContent: 'space-between' },
  ring: { width: 22, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#9AA1AC', backgroundColor: '#F4F1EA' },
  margin: { position: 'absolute', left: 78, top: 0, bottom: 0, width: 1.5, backgroundColor: '#E8A3A0' },
  empty: { fontFamily: FONTS.readable, fontSize: 15, color: '#8A8272', height: LINE * 2, lineHeight: LINE },
  section: { fontFamily: FONTS.stubSerif, fontSize: 24, height: LINE, lineHeight: LINE + 6, marginTop: LINE / 2 },
  row: { flexDirection: 'row', alignItems: 'center', height: LINE, gap: 8, marginLeft: -48, paddingLeft: 4, borderRadius: 4 },
  boxHit: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  box: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: '#0F2240', alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: '#1E7A78', borderColor: '#1E7A78' },
  text: { flex: 1, fontFamily: FONTS.readable, fontSize: 16, color: '#1E2A38' },
  textDone: { color: '#9A927F', textDecorationLine: 'line-through' },
  when: { fontFamily: FONTS.readable, fontSize: 12, color: '#9A927F' },
  del: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
