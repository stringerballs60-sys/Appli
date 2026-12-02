import { View, Text, Pressable, StyleSheet } from 'react-native';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FONTS } from '@/constants/typography';
import { ChannelBadge } from '@/components/ui/ChannelBadge';
import { Payer } from '@/types';
import { Amount, ComptaViewProps, LedgerLine, PAYER_COLORS, PAYER_NAMES, euros, monthLabel } from './model';

const L = {
  papier: '#FAFBF6',
  ligne: '#DCE6DD',
  vert: '#2F5D50',
  encre: '#1E2A38',
  doux: '#6B7570',
  marge: '#C9605A',
  sepia: '#9A6B12',
  estime: '#8C948F',
};
const W = { date: 64, nights: 46, cleaning: 80, beds: 66, commission: 96, total: 92 };

const num = (v: number) => Math.round(v).toLocaleString('fr-FR').replace(/ /g, ' ');

function Cell({ amount, width }: { amount: Amount; width: number }) {
  if (!amount) return <Text style={[st.num, { width, color: '#C3CBC5' }]}>—</Text>;
  return (
    <Text style={[st.num, { width }, amount.estimated && st.estimated]}>
      {amount.estimated ? '≈ ' : ''}{num(amount.value)}
    </Text>
  );
}

function Rule() {
  return (
    <View style={st.rule}>
      <View style={st.ruleLine} />
      <View style={st.ruleLine} />
    </View>
  );
}

function Row({ l, onOpen }: { l: LedgerLine; onOpen: () => void }) {
  return (
    <Pressable onPress={onOpen} style={({ hovered }: any) => [st.row, hovered && { backgroundColor: 'rgba(47,93,80,0.05)' }]} accessibilityRole="button" accessibilityLabel={`${l.r.guest_name}, ${l.property?.name}, ${euros(l.total)}`}>
      <Text style={[st.date, { width: W.date }]}>{format(parseISO(l.r.check_in), 'd MMM', { locale: fr })}</Text>
      <View style={st.place}>
        <View style={[st.dot, { backgroundColor: l.property?.color ?? '#999' }]} />
        <Text style={st.placeText} numberOfLines={1}>{l.property?.name ?? '—'}</Text>
      </View>
      <Text style={st.guest} numberOfLines={1}>{l.r.guest_name}</Text>
      <View style={{ width: 30, alignItems: 'center' }}><ChannelBadge channel={l.channel} size={16} /></View>
      <Text style={[st.num, { width: W.nights, color: L.doux }]}>{l.r.nb_nights}</Text>
      <Cell amount={l.cleaning} width={W.cleaning} />
      <Cell amount={l.beds} width={W.beds} />
      {l.commission != null ? (
        <Text style={[st.num, { width: W.commission }]}>{num(l.commission)}</Text>
      ) : l.commissionNeeded ? (
        <Text style={[st.num, st.missing, { width: W.commission }]}>à saisir</Text>
      ) : (
        <Text style={[st.num, { width: W.commission, color: '#C3CBC5' }]}>—</Text>
      )}
      <Rule />
      <Text style={[st.num, st.total, { width: W.total }, l.estimated && { color: L.estime }]}>{num(l.total)} €</Text>
    </Pressable>
  );
}

export function LedgerView({ ledger, onOpen, month, onMonth }: ComptaViewProps) {
  const groups: { key: string; lines: LedgerLine[] }[] = [];
  ledger.lines.forEach((l) => {
    const g = groups[groups.length - 1];
    if (g && g.key === l.month) g.lines.push(l);
    else groups.push({ key: l.month, lines: [l] });
  });

  return (
    <View style={st.wrap}>
      <View style={st.summary}>
        <View>
          <Text style={st.sumLabel}>{month ? `Recettes de ${monthLabel(month).toLowerCase()}` : 'Recettes de la saison'}</Text>
          <Text style={st.sumBig}>{euros(ledger.total)}</Text>
          {ledger.estimatedTotal > 0 && <Text style={st.sumNote}>dont ≈ {euros(ledger.estimatedTotal)} estimés d'après les tarifs</Text>}
        </View>
        <View style={{ flex: 1 }} />
        {(['platform', 'owner', 'onsite'] as Payer[]).map((p) => (
          <View key={p} style={st.payer}>
            <Text style={[st.payerName, { color: PAYER_COLORS[p] }]}>{PAYER_NAMES[p]}</Text>
            <Text style={[st.payerValue, { color: PAYER_COLORS[p] }]}>{euros(ledger.split[p])}</Text>
          </View>
        ))}
      </View>

      <View style={st.book}>
        <View style={st.head}>
          <Text style={[st.th, { width: W.date }]}>Arrivée</Text>
          <Text style={[st.th, { flex: 1.3 }]}>Logement</Text>
          <Text style={[st.th, { flex: 1 }]}>Voyageur</Text>
          <Text style={[st.th, { width: 30 }]}> </Text>
          <Text style={[st.th, st.thNum, { width: W.nights }]}>Nuits</Text>
          <Text style={[st.th, st.thNum, { width: W.cleaning }]}>Ménage</Text>
          <Text style={[st.th, st.thNum, { width: W.beds }]}>Lits</Text>
          <Text style={[st.th, st.thNum, { width: W.commission }]}>Commission</Text>
          <Rule />
          <Text style={[st.th, st.thNum, { width: W.total }]}>Total</Text>
        </View>

        {groups.map((g) => {
          const sum = g.lines.reduce(
            (a, l) => ({ c: a.c + (l.cleaning?.value ?? 0), b: a.b + (l.beds?.value ?? 0), m: a.m + (l.commission ?? 0), t: a.t + l.total, n: a.n + (l.r.nb_nights ?? 0) }),
            { c: 0, b: 0, m: 0, t: 0, n: 0 }
          );
          return (
            <View key={g.key}>
              <Pressable onPress={() => onMonth(month === g.key ? null : g.key)} style={st.monthHead}>
                <Text style={st.monthName}>{monthLabel(g.key)}</Text>
                <Text style={st.monthCount}>{g.lines.length} séjour{g.lines.length > 1 ? 's' : ''}</Text>
              </Pressable>
              {g.lines.map((l) => <Row key={l.r.id} l={l} onOpen={() => onOpen(l.r)} />)}
              <View style={st.subtotal}>
                <Text style={[st.subLabel, { width: W.date }]}>Total</Text>
                <Text style={[st.subLabel, { flex: 2.3 }]}>{monthLabel(g.key).toLowerCase()}</Text>
                <View style={{ width: 30 }} />
                <Text style={[st.num, st.subNum, { width: W.nights }]}>{sum.n}</Text>
                <Text style={[st.num, st.subNum, { width: W.cleaning }]}>{num(sum.c)}</Text>
                <Text style={[st.num, st.subNum, { width: W.beds }]}>{num(sum.b)}</Text>
                <Text style={[st.num, st.subNum, { width: W.commission }]}>{num(sum.m)}</Text>
                <Rule />
                <Text style={[st.num, st.subNum, st.total, { width: W.total }]}>{num(sum.t)} €</Text>
              </View>
            </View>
          );
        })}

        <View style={st.grand}>
          <Text style={[st.grandLabel, { flex: 1 }]}>{month ? 'Total du mois' : 'Total de la saison'}</Text>
          <Text style={[st.num, st.grandNum, { width: W.nights }]}>{ledger.nights}</Text>
          <Text style={[st.num, st.grandNum, { width: W.cleaning }]}>{num(ledger.cleaning)}</Text>
          <Text style={[st.num, st.grandNum, { width: W.beds }]}>{num(ledger.beds)}</Text>
          <Text style={[st.num, st.grandNum, { width: W.commission }]}>{num(ledger.commission)}</Text>
          <Rule />
          <Text style={[st.num, st.grandNum, { width: W.total }]}>{num(ledger.total)} €</Text>
        </View>
      </View>
      <Text style={st.legend}>≈ montant estimé d'après le tarif du logement, pas encore enregistré · clic sur une ligne = modifier la résa</Text>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, gap: 16 },
  summary: { flexDirection: 'row', alignItems: 'flex-end', gap: 28 },
  sumLabel: { fontFamily: FONTS.readable, fontSize: 13, color: L.doux },
  sumBig: { fontFamily: FONTS.stubSerif, fontSize: 46, color: L.encre, lineHeight: 50 },
  sumNote: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: L.estime },
  payer: { alignItems: 'flex-end' },
  payerName: { fontFamily: FONTS.readableBold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase' },
  payerValue: { fontFamily: FONTS.readableBold, fontSize: 22, fontVariant: ['tabular-nums'] },
  book: { backgroundColor: L.papier, borderRadius: 6, borderWidth: 1, borderColor: '#D5DDD4', overflow: 'hidden', boxShadow: '0 1px 2px rgba(30,42,56,0.06)' } as any,
  head: { flexDirection: 'row', alignItems: 'center', height: 38, paddingHorizontal: 16, borderBottomWidth: 2, borderBottomColor: L.vert, gap: 8 },
  th: { fontFamily: FONTS.readableBold, fontSize: 11, color: L.vert, textTransform: 'uppercase', letterSpacing: 0.6 },
  thNum: { textAlign: 'right' },
  monthHead: { flexDirection: 'row', alignItems: 'baseline', gap: 10, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  monthName: { fontFamily: FONTS.stubSerif, fontSize: 24, color: L.vert },
  monthCount: { fontFamily: FONTS.readable, fontSize: 12, color: L.doux },
  row: { flexDirection: 'row', alignItems: 'center', height: 34, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: L.ligne, gap: 8, cursor: 'pointer' as any },
  date: { fontFamily: FONTS.readable, fontSize: 13, color: L.doux, fontVariant: ['tabular-nums'] },
  place: { flex: 1.3, flexDirection: 'row', alignItems: 'center', gap: 7, minWidth: 0 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  placeText: { fontFamily: FONTS.readableBold, fontSize: 13, color: L.encre, flexShrink: 1 },
  guest: { flex: 1, fontFamily: FONTS.readable, fontSize: 13, color: L.encre },
  num: { fontFamily: FONTS.readable, fontSize: 13.5, color: L.encre, textAlign: 'right', fontVariant: ['tabular-nums'] },
  estimated: { color: L.estime, fontStyle: 'italic' },
  missing: { color: L.sepia, fontStyle: 'italic', fontSize: 12.5 },
  total: { fontFamily: FONTS.readableBold },
  rule: { flexDirection: 'row', gap: 2, alignSelf: 'stretch', marginHorizontal: 4 },
  ruleLine: { width: 1, backgroundColor: L.marge },
  subtotal: { flexDirection: 'row', alignItems: 'center', height: 34, paddingHorizontal: 16, gap: 8, backgroundColor: 'rgba(47,93,80,0.06)', borderBottomWidth: 1, borderBottomColor: L.vert },
  subLabel: { fontFamily: FONTS.readableBold, fontSize: 12, color: L.vert },
  subNum: { fontFamily: FONTS.readableBold, color: L.vert },
  grand: { flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 16, gap: 8, borderTopWidth: 3, borderTopColor: L.vert, borderStyle: 'solid' },
  grandLabel: { fontFamily: FONTS.readableBold, fontSize: 14, color: L.encre },
  grandNum: { fontFamily: FONTS.readableBold, fontSize: 14.5 },
  legend: { fontFamily: FONTS.readable, fontSize: 12, color: L.doux },
});
