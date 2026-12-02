import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FONTS } from '@/constants/typography';
import { ChannelBadge } from '@/components/ui/ChannelBadge';
import { useSetAmounts } from '@/hooks/useReservations';
import { parsePrice } from '@/utils/price';
import { Alert } from '@/utils/alert';
import { Ledger, LedgerLine, euros, tariffFill } from './model';

const INK = '#1E2A38';
const SOFT = '#6B6355';
const SEPIA = '#9A6B12';
const SHOW = 40;

const shortDate = (d: string) => format(parseISO(d), 'd MMM', { locale: fr });

function MissingRow({ line, focus, onSaved, inputRef }: { line: LedgerLine; focus: boolean; onSaved: () => void; inputRef: (el: TextInput | null) => void }) {
  const [text, setText] = useState('');
  const setAmounts = useSetAmounts();
  const value = parsePrice(text);
  const save = () => {
    if (value == null) return;
    setAmounts.mutate([{ id: line.r.id, commission_amount: value }], { onSuccess: onSaved });
  };
  return (
    <View style={[st.row, focus && st.rowFocus]}>
      <View style={[st.dot, { backgroundColor: line.property?.color ?? '#999' }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={st.rowTitle} numberOfLines={1}>{line.property?.name ?? '—'} · {line.r.guest_name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
          <ChannelBadge channel={line.channel} size={13} />
          <Text style={st.rowSub}>{shortDate(line.r.check_in)} → {shortDate(line.r.check_out)} · {line.r.nb_nights} n.</Text>
        </View>
      </View>
      <View style={st.inputWrap}>
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          onSubmitEditing={save}
          placeholder="Com."
          placeholderTextColor="#B9AE98"
          inputMode="decimal"
          style={[st.input, { outlineStyle: 'none' } as any]}
          accessibilityLabel={`Commission pour ${line.r.guest_name}, ${line.property?.name ?? ''}`}
        />
        <Text style={st.euro}>€</Text>
      </View>
      <Pressable onPress={save} disabled={value == null || setAmounts.isPending} style={[st.ok, (value == null || setAmounts.isPending) && { opacity: 0.3 }]} accessibilityLabel="Enregistrer la commission">
        <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

export function CompletePanel({ ledger, year, onExport }: { ledger: Ledger; year: number; onExport: () => void }) {
  const setAmounts = useSetAmounts();
  const fill = useMemo(() => tariffFill(ledger.fillable), [ledger.fillable]);
  const fillTotal = fill.reduce((s, r) => s + (r.cleaning_amount ?? 0) + (r.beds_amount ?? 0), 0);
  const missing = ledger.missingCommission;
  const refs = useRef<Record<string, TextInput | null>>({});
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    if (focusId && refs.current[focusId]) refs.current[focusId]?.focus();
  }, [focusId, missing]);

  const saveFill = () =>
    Alert.alert(
      `Enregistrer ${fill.length} montant${fill.length > 1 ? 's' : ''} ?`,
      `Ménages et lits d'après les tarifs de chaque logement, pour les résas qui n'en ont pas encore (${euros(fillTotal)}). Tu pourras toujours les modifier dans chaque résa.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Enregistrer', onPress: () => setAmounts.mutate(fill) },
      ]
    );

  return (
    <View style={st.panel}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={st.h}>À compléter</Text>
        <Text style={st.hSub}>
          {missing.length === 0 && fill.length === 0 ? `Tout est saisi pour ${year}.` : 'Pour des chiffres justes, sans rien estimer.'}
        </Text>

        {fill.length > 0 && (
          <View style={st.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <MaterialCommunityIcons name="broom" size={18} color={INK} />
              <Text style={st.cardTitle}>Ménages et lits</Text>
            </View>
            <Text style={st.cardText}>
              {fill.length} résa{fill.length > 1 ? 's' : ''} sans montant. D'après tes tarifs : <Text style={{ fontFamily: FONTS.readableBold }}>{euros(fillTotal)}</Text>.
            </Text>
            <Pressable onPress={saveFill} disabled={setAmounts.isPending} style={({ pressed }: any) => [st.btn, pressed && { transform: [{ scale: 0.97 }] }]}>
              <Text style={st.btnText}>{setAmounts.isPending ? 'Enregistrement…' : 'Enregistrer d\'après les tarifs'}</Text>
            </Pressable>
          </View>
        )}

        {missing.length > 0 && (
          <>
            <View style={st.listHead}>
              <Text style={st.listTitle}>Commissions à saisir</Text>
              <Text style={st.count}>{missing.length}</Text>
            </View>
            <Text style={st.tip}>Tape le montant reçu puis Entrée : on passe à la suivante.</Text>
            <View style={{ gap: 2 }}>
              {missing.slice(0, SHOW).map((l, i) => (
                <MissingRow
                  key={l.r.id}
                  line={l}
                  focus={focusId === l.r.id}
                  inputRef={(el) => { refs.current[l.r.id] = el; }}
                  onSaved={() => setFocusId(missing[i + 1]?.r.id ?? null)}
                />
              ))}
            </View>
            {missing.length > SHOW && <Text style={st.more}>et {missing.length - SHOW} autres, plus loin dans la saison</Text>}
          </>
        )}

        <Pressable onPress={onExport} style={({ hovered }: any) => [st.export, hovered && { backgroundColor: '#EFE8DA' }]}>
          <MaterialCommunityIcons name="file-delimited-outline" size={18} color={INK} />
          <View style={{ flex: 1 }}>
            <Text style={st.exportTitle}>Exporter pour le comptable</Text>
            <Text style={st.exportSub}>Fichier .csv qui s'ouvre dans Excel</Text>
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  panel: { width: 360, flexGrow: 0, flexShrink: 0, backgroundColor: '#FFFDF8', borderLeftWidth: 1, borderLeftColor: '#E6DFD1' },
  h: { fontFamily: FONTS.readableBold, fontSize: 18, color: INK },
  hSub: { fontFamily: FONTS.readable, fontSize: 13, color: SOFT, marginTop: 2, marginBottom: 14 },
  card: { backgroundColor: '#F6F1E6', borderRadius: 12, padding: 14, gap: 8, marginBottom: 18 },
  cardTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK },
  cardText: { fontFamily: FONTS.readable, fontSize: 13, color: '#3D4652', lineHeight: 18 },
  btn: { backgroundColor: INK, borderRadius: 8, height: 38, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  btnText: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#FFFFFF' },
  listHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  listTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK },
  count: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#FFFFFF', backgroundColor: SEPIA, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden' },
  tip: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT, marginTop: 3, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 7, paddingHorizontal: 6, marginHorizontal: -6, borderRadius: 8 },
  rowFocus: { backgroundColor: 'rgba(201,162,39,0.12)' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowTitle: { fontFamily: FONTS.readableBold, fontSize: 13, color: INK },
  rowSub: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5, borderStyle: 'dashed', borderBottomColor: SEPIA, width: 74 },
  input: { flex: 1, fontFamily: FONTS.readableBold, fontSize: 14, color: INK, textAlign: 'right', paddingVertical: 4, fontVariant: ['tabular-nums'], width: 50 },
  euro: { fontFamily: FONTS.readable, fontSize: 13, color: SOFT, marginLeft: 3 },
  ok: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#1E7A78', alignItems: 'center', justifyContent: 'center' },
  more: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT, marginTop: 8 },
  export: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E1D8C6' },
  exportTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK },
  exportSub: { fontFamily: FONTS.readable, fontSize: 12, color: SOFT },
});
