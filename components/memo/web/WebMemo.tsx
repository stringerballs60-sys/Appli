import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FONTS } from '@/constants/typography';
import { Alert } from '@/utils/alert';
import { useAddMemo, useDeleteMemo, useDoneMemos, useMarkMemoDone, useMarkMemoPending, usePendingMemos } from '@/hooks/useMemos';
import { Memo, MemoPriority } from '@/types';
import { MEMO_VIEWS, MemoView, PRIORITIES, PRIORITY_ACCENT, PRIORITY_LABELS } from './model';
import { CorkView } from './CorkView';
import { LineView } from './LineView';
import { NotebookView } from './NotebookView';

const NUIT = '#0F2240';
const VIEW_STORE = 'kaza_memo_view';

export function WebMemo() {
  const { data: pending, isLoading, isError, refetch } = usePendingMemos();
  const { data: done } = useDoneMemos();
  const add = useAddMemo();
  const markDone = useMarkMemoDone();
  const markPending = useMarkMemoPending();
  const remove = useDeleteMemo();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<MemoPriority>('normal');
  const [view, setView] = useState<MemoView>('cork');
  const input = useRef<TextInput>(null);

  useEffect(() => {
    AsyncStorage.getItem(VIEW_STORE).then((v) => {
      if (v === 'cork' || v === 'line' || v === 'notebook') setView(v);
    }).catch(() => {});
    setTimeout(() => input.current?.focus(), 50);
  }, []);
  const chooseView = (v: MemoView) => { setView(v); AsyncStorage.setItem(VIEW_STORE, v).catch(() => {}); };

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    add.mutate({ text: t, priority }, { onSuccess: () => { setText(''); setPriority('normal'); input.current?.focus(); } });
  };
  const onKey = (e: any) => {
    if (e.nativeEvent.key === 'Enter' && (e.nativeEvent.ctrlKey || e.nativeEvent.metaKey)) {
      e.preventDefault?.();
      setPriority((p) => (p === 'urgent' ? 'normal' : 'urgent'));
    }
  };

  const onDelete = (m: Memo) =>
    Alert.alert('Supprimer cette note ?', `« ${m.text} »`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => remove.mutate(m.id) },
    ]);

  const list = pending ?? [];
  const urgent = list.filter((m) => m.priority === 'urgent').length;
  const props = {
    pending: list,
    done: done ?? [],
    onDone: (m: Memo) => markDone.mutate(m.id),
    onUndo: (m: Memo) => markPending.mutate(m.id),
    onDelete,
  };

  return (
    <View style={st.root}>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>Mémo</Text>
          <Text style={st.sub}>
            {list.length === 0 ? 'Rien à faire' : `${list.length} note${list.length > 1 ? 's' : ''} à faire`}
            {urgent > 0 ? ` · ${urgent} urgente${urgent > 1 ? 's' : ''}` : ''}
          </Text>
        </View>
      </View>

      <View style={st.addRow}>
        <View style={[st.addBox, { borderColor: priority === 'urgent' ? PRIORITY_ACCENT.urgent : '#DDD5C5' }]}>
          <TextInput
            ref={input}
            value={text}
            onChangeText={setText}
            onSubmitEditing={submit}
            onKeyPress={onKey}
            placeholder="Nouvelle note… puis Entrée"
            placeholderTextColor="#9A927F"
            style={[st.addInput, { outlineStyle: 'none' } as any]}
            accessibilityLabel="Nouvelle note"
          />
          <View style={st.prios}>
            {PRIORITIES.map((p) => (
              <Pressable key={p} onPress={() => setPriority(p)} style={[st.prio, priority === p && { backgroundColor: PRIORITY_ACCENT[p] }]} accessibilityState={{ selected: priority === p }}>
                <Text style={[st.prioText, { color: priority === p ? '#FFFFFF' : PRIORITY_ACCENT[p] }]}>{PRIORITY_LABELS[p]}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={submit} disabled={!text.trim() || add.isPending} style={({ pressed }: any) => [st.addBtn, (!text.trim() || add.isPending) && { opacity: 0.35 }, pressed && { transform: [{ scale: 0.97 }] }]}>
            <Text style={st.addBtnText}>Ajouter</Text>
          </Pressable>
        </View>
        <Text style={st.hint}>Ctrl + Entrée bascule en urgent</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
        {isLoading ? (
          <ActivityIndicator color={NUIT} style={{ marginTop: 60 }} />
        ) : isError ? (
          <View style={st.center}>
            <Text style={st.centerText}>Impossible de charger le mémo.</Text>
            <Pressable onPress={() => refetch()} style={st.retry}><Text style={st.retryText}>Réessayer</Text></Pressable>
          </View>
        ) : view === 'line' ? <LineView {...props} />
          : view === 'notebook' ? <NotebookView {...props} />
          : <CorkView {...props} />}
      </ScrollView>

      <View style={st.switcher}>
        <Text style={st.switchLabel}>Version à tester :</Text>
        {MEMO_VIEWS.map((v) => (
          <Pressable key={v.key} onPress={() => chooseView(v.key)} style={[st.switchBtn, view === v.key && st.switchOn]}>
            <Text style={[st.switchText, view === v.key && { color: '#FFFFFF' }]}>{v.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F1EA' },
  top: { backgroundColor: NUIT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, height: 68 },
  title: { fontFamily: FONTS.readableBold, fontSize: 20, color: '#FFFFFF' },
  sub: { fontFamily: FONTS.readable, fontSize: 13, color: '#AEB9CD', marginTop: 1 },
  addRow: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 6 },
  addBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFDF8', borderRadius: 12, borderWidth: 1.5, paddingLeft: 16, paddingRight: 6, height: 54, maxWidth: 920 },
  addInput: { flex: 1, fontFamily: FONTS.readable, fontSize: 16, color: NUIT, height: 50 },
  prios: { flexDirection: 'row', gap: 4 },
  prio: { paddingHorizontal: 10, height: 30, borderRadius: 15, justifyContent: 'center' },
  prioText: { fontFamily: FONTS.readableBold, fontSize: 12 },
  addBtn: { backgroundColor: NUIT, borderRadius: 8, height: 40, paddingHorizontal: 16, justifyContent: 'center' },
  addBtnText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#FFFFFF' },
  hint: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A8272', marginTop: 6, marginLeft: 4 },
  center: { alignItems: 'center', marginTop: 60, gap: 12 },
  centerText: { fontFamily: FONTS.readable, fontSize: 15, color: '#6B6355' },
  retry: { backgroundColor: NUIT, borderRadius: 8, paddingHorizontal: 16, height: 36, justifyContent: 'center' },
  retryText: { fontFamily: FONTS.readableBold, color: '#FFFFFF' },
  switcher: {
    position: 'absolute', left: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFFFFF', borderRadius: 10, padding: 5, paddingLeft: 12, boxShadow: '0 6px 20px rgba(15,34,64,0.18)',
  } as any,
  switchLabel: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginRight: 4 },
  switchBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  switchOn: { backgroundColor: NUIT },
  switchText: { fontFamily: FONTS.readableBold, fontSize: 12, color: NUIT },
});
