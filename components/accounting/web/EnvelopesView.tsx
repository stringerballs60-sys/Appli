import { View, Text, Pressable, StyleSheet } from 'react-native';
import { FONTS } from '@/constants/typography';
import { ChannelBadge } from '@/components/ui/ChannelBadge';
import { CHANNEL_LABELS } from '@/constants/channels';
import { Payer } from '@/types';
import { ComptaViewProps, PAYER_COLORS, PAYER_HINTS, PAYER_NAMES, euros } from './model';

const E = {
  kraft: '#E9DCC0',
  kraftFonce: '#D8C7A3',
  papier: '#FFFDF8',
  encre: '#2A2418',
  doux: '#6B6355',
};

function Envelope({ payer, total, children, tilt }: { payer: Payer; total: number; children: React.ReactNode; tilt: number }) {
  const color = PAYER_COLORS[payer];
  return (
    <View style={st.env}>
      <View style={st.flapWrap}>
        <View style={st.flap} />
      </View>
      <View style={st.envBody}>
        <View style={[st.stamp, { borderColor: color, transform: [{ rotate: `${tilt}deg` }] }]}>
          <Text style={[st.stampName, { color }]}>{PAYER_NAMES[payer]}</Text>
          <Text style={[st.stampValue, { color }]}>{euros(total)}</Text>
        </View>
        <Text style={st.envHint}>{PAYER_HINTS[payer]}</Text>
        <View style={st.envList}>{children}</View>
      </View>
    </View>
  );
}

export function EnvelopesView({ ledger, month, onMonth, propertyId, onProperty }: ComptaViewProps) {
  const top = (p: Payer) => ledger.byProperty.filter((r) => r.split[p] > 0).sort((a, b) => b.split[p] - a.split[p]).slice(0, 5);
  const maxMonth = Math.max(1, ...ledger.byMonth.map((m) => m.total));
  const allMonths = ledger.byMonth;

  return (
    <View style={st.wrap}>
      <View style={st.head}>
        <View>
          <Text style={st.label}>{month ? 'Total du mois' : 'Total de la saison'}</Text>
          <Text style={st.big}>{euros(ledger.total)}</Text>
        </View>
        <Text style={st.headNote}>
          {ledger.cleaning > 0 && `${euros(ledger.cleaning)} de ménages`}
          {ledger.beds > 0 && ` · ${euros(ledger.beds)} de lits`}
          {ledger.commission > 0 && ` · ${euros(ledger.commission)} de commissions`}
          {ledger.estimatedTotal > 0 && `\ndont ≈ ${euros(ledger.estimatedTotal)} estimés d'après les tarifs`}
        </Text>
      </View>

      <View style={st.envelopes}>
        <Envelope payer="platform" total={ledger.split.platform} tilt={-3}>
          {ledger.byChannel.map((c) => (
            <View key={c.channel} style={st.line}>
              <ChannelBadge channel={c.channel} size={16} />
              <Text style={st.lineName}>{CHANNEL_LABELS[c.channel]}</Text>
              <Text style={st.lineValue}>{euros(c.total)}</Text>
            </View>
          ))}
          {ledger.byChannel.length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
        <Envelope payer="owner" total={ledger.split.owner} tilt={2}>
          {top('owner').map((r) => (
            <Pressable key={r.name} onPress={() => onProperty(propertyId === r.property?.id ? null : r.property?.id ?? null)} style={st.line}>
              <View style={[st.dot, { backgroundColor: r.property?.color ?? '#999' }]} />
              <Text style={st.lineName} numberOfLines={1}>{r.name}</Text>
              <Text style={st.lineValue}>{euros(r.split.owner)}</Text>
            </Pressable>
          ))}
          {top('owner').length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
        <Envelope payer="onsite" total={ledger.split.onsite} tilt={-1.5}>
          {top('onsite').map((r) => (
            <Pressable key={r.name} onPress={() => onProperty(propertyId === r.property?.id ? null : r.property?.id ?? null)} style={st.line}>
              <View style={[st.dot, { backgroundColor: r.property?.color ?? '#999' }]} />
              <Text style={st.lineName} numberOfLines={1}>{r.name}</Text>
              <Text style={st.lineValue}>{euros(r.split.onsite)}</Text>
            </Pressable>
          ))}
          {top('onsite').length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
      </View>

      <Text style={st.section}>Mois par mois</Text>
      <View style={st.months}>
        {allMonths.map((m) => {
          const on = month === m.key;
          return (
            <Pressable key={m.key} onPress={() => onMonth(on ? null : m.key)} style={({ hovered }: any) => [st.month, on && st.monthOn, hovered && !on && { backgroundColor: '#FBF7EE' }]}>
              <Text style={[st.monthName, on && { color: '#FFFFFF' }]}>{m.short}</Text>
              <View style={st.monthBar}>
                {(['platform', 'owner', 'onsite'] as Payer[]).map((p) => (
                  <View key={p} style={{ height: (m.split[p] / maxMonth) * 70, backgroundColor: PAYER_COLORS[p], opacity: on ? 1 : 0.85 }} />
                ))}
              </View>
              <Text style={[st.monthValue, on && { color: '#FFFFFF' }]}>{m.total > 0 ? euros(m.total) : '—'}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={st.section}>Par logement</Text>
      <View style={st.table}>
        {ledger.byProperty.map((r) => {
          const on = propertyId === r.property?.id;
          return (
            <Pressable key={r.name} onPress={() => onProperty(on ? null : r.property?.id ?? null)} style={({ hovered }: any) => [st.propRow, (on || hovered) && { backgroundColor: '#FBF7EE' }]}>
              <View style={[st.dot, { backgroundColor: r.property?.color ?? '#999' }]} />
              <Text style={st.propName} numberOfLines={1}>{r.name}</Text>
              <Text style={st.propMeta}>{r.stays} séj. · {r.nights} n.</Text>
              <View style={st.propBar}>
                {(['platform', 'owner', 'onsite'] as Payer[]).map((p) => (
                  <View key={p} style={{ flex: r.split[p], backgroundColor: PAYER_COLORS[p] }} />
                ))}
              </View>
              {r.missing > 0 ? <Text style={st.propMissing}>{r.missing} com. à saisir</Text> : <View style={{ width: 96 }} />}
              <Text style={st.propValue}>{euros(r.total)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 24 },
  label: { fontFamily: FONTS.readable, fontSize: 13, color: E.doux },
  big: { fontFamily: FONTS.stubSerif, fontSize: 46, color: E.encre, lineHeight: 50 },
  headNote: { fontFamily: FONTS.readable, fontSize: 13, color: E.doux, lineHeight: 19, paddingBottom: 4 },
  envelopes: { flexDirection: 'row', gap: 16, marginTop: 6 },
  env: { flex: 1, minWidth: 0 },
  flapWrap: { height: 34, overflow: 'hidden', alignItems: 'center' },
  flap: { width: 0, height: 0, borderLeftWidth: 200, borderRightWidth: 200, borderBottomWidth: 34, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: E.kraftFonce },
  envBody: { backgroundColor: E.kraft, borderRadius: 4, borderTopLeftRadius: 0, borderTopRightRadius: 0, padding: 18, minHeight: 210, boxShadow: '0 2px 0 rgba(0,0,0,0.05), 0 8px 18px rgba(42,36,24,0.10)' } as any,
  stamp: { alignSelf: 'flex-start', borderWidth: 2.5, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, borderStyle: 'solid', backgroundColor: 'rgba(255,253,248,0.35)' },
  stampName: { fontFamily: FONTS.readableBold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  stampValue: { fontFamily: FONTS.readableBold, fontSize: 26, fontVariant: ['tabular-nums'], lineHeight: 30 },
  envHint: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux, marginTop: 10 },
  envList: { marginTop: 10, gap: 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 28, borderBottomWidth: 1, borderBottomColor: 'rgba(107,99,85,0.18)', borderStyle: 'dashed' },
  lineName: { flex: 1, fontFamily: FONTS.readable, fontSize: 13, color: E.encre },
  lineValue: { fontFamily: FONTS.readableBold, fontSize: 13, color: E.encre, fontVariant: ['tabular-nums'] },
  none: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 13, color: E.doux },
  dot: { width: 8, height: 8, borderRadius: 4 },
  section: { fontFamily: FONTS.readableBold, fontSize: 15, color: E.encre, marginTop: 14 },
  months: { flexDirection: 'row', gap: 6 },
  month: { flex: 1, alignItems: 'center', backgroundColor: E.papier, borderRadius: 10, paddingVertical: 10, gap: 6, borderWidth: 1, borderColor: '#E6DFD1' },
  monthOn: { backgroundColor: '#0F2240', borderColor: '#0F2240' },
  monthName: { fontFamily: FONTS.readableBold, fontSize: 12, color: E.encre },
  monthBar: { width: 22, height: 72, justifyContent: 'flex-end', borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(107,99,85,0.08)' },
  monthValue: { fontFamily: FONTS.readable, fontSize: 11.5, color: E.doux, fontVariant: ['tabular-nums'] },
  table: { backgroundColor: E.papier, borderRadius: 12, borderWidth: 1, borderColor: '#E6DFD1', overflow: 'hidden' },
  propRow: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 42, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: '#F0EADD' },
  propName: { width: 170, fontFamily: FONTS.readableBold, fontSize: 13.5, color: E.encre },
  propMeta: { width: 100, fontFamily: FONTS.readable, fontSize: 12, color: E.doux, fontVariant: ['tabular-nums'] },
  propBar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row', backgroundColor: '#EFE9DC' },
  propMissing: { width: 96, fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: '#9A6B12', textAlign: 'right' },
  propValue: { width: 86, fontFamily: FONTS.readableBold, fontSize: 14, color: E.encre, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
