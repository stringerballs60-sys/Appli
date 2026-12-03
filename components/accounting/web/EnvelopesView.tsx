import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
  grille: '#EEE7D8',
};
const CHART_H = 190;
const PAYERS: Payer[] = ['platform', 'owner', 'onsite'];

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
  const stays = ledger.lines.length;
  const kpis: [string, string][] = [
    ['séjours', String(stays)],
    ['nuits', String(ledger.nights)],
    ['par séjour', euros(stays ? ledger.total / stays : 0)],
  ];

  const max = Math.max(1, ...ledger.byMonth.map((m) => m.total));
  const step = max > 4000 ? 1000 : max > 2000 ? 500 : max > 800 ? 200 : 100;
  const ceil = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.floor(ceil / step) + 1 }, (_, i) => i * step).filter((_, i, a) => a.length <= 6 || i % 2 === 0);
  const maxProp = Math.max(1, ...ledger.byProperty.map((r) => r.total));
  const [allHomes, setAllHomes] = useState(false);
  const homes = allHomes ? ledger.byProperty : ledger.byProperty.slice(0, 3);
  const hidden = ledger.byProperty.length - 3;

  const envelopeLine = (r: (typeof ledger.byProperty)[number], p: Payer) => (
    <Pressable key={r.name} onPress={() => onProperty(propertyId === r.property?.id ? null : r.property?.id ?? null)} style={st.line}>
      <View style={[st.dot, { backgroundColor: r.property?.color ?? '#999' }]} />
      <Text style={st.lineName} numberOfLines={1}>{r.name}</Text>
      <Text style={st.lineValue}>{euros(r.split[p])}</Text>
    </Pressable>
  );

  return (
    <View style={st.wrap}>
      <View style={st.head}>
        <View>
          <Text style={st.label}>{month ? 'Total du mois' : 'Total de la saison'}</Text>
          <Text style={st.big}>{euros(ledger.total)}</Text>
          {ledger.estimatedTotal > 0 && <Text style={st.estimate}>dont ≈ {euros(ledger.estimatedTotal)} estimés d'après les tarifs</Text>}
        </View>
        <View style={st.kpis}>
          {kpis.map(([k, v]) => (
            <View key={k} style={st.kpi}>
              <Text style={st.kpiValue}>{v}</Text>
              <Text style={st.kpiLabel}>{k}</Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={st.headNote}>
        {[
          ledger.cleaning > 0 && `${euros(ledger.cleaning)} de ménages`,
          ledger.beds > 0 && `${euros(ledger.beds)} de lits`,
          ledger.commission > 0 && `${euros(ledger.commission)} de commissions`,
        ].filter(Boolean).join(' · ')}
      </Text>

      <View style={st.envelopes}>
        <Envelope payer="platform" total={ledger.split.platform} tilt={-3}>
          {ledger.byChannel.map((c) => (
            <View key={c.channel} style={st.line}>
              <ChannelBadge channel={c.channel} size={16} />
              <Text style={st.lineName}>{CHANNEL_LABELS[c.channel]}</Text>
              <Text style={st.lineMeta}>{c.stays} séj.</Text>
              <Text style={st.lineValue}>{euros(c.total)}</Text>
            </View>
          ))}
          {ledger.byChannel.length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
        <Envelope payer="owner" total={ledger.split.owner} tilt={2}>
          {top('owner').map((r) => envelopeLine(r, 'owner'))}
          {top('owner').length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
        <Envelope payer="onsite" total={ledger.split.onsite} tilt={-1.5}>
          {top('onsite').map((r) => envelopeLine(r, 'onsite'))}
          {top('onsite').length === 0 && <Text style={st.none}>Rien pour l'instant</Text>}
        </Envelope>
      </View>

      <View style={st.card}>
        <View style={st.cardHead}>
          <Text style={st.cardTitle}>Mois par mois</Text>
          <Text style={st.cardHint}>clic sur un mois = filtrer la page</Text>
        </View>
        <View style={st.chart}>
          <View style={st.axis}>
            {ticks.map((t) => (
              <Text key={t} style={[st.tick, { top: CHART_H - (t / ceil) * CHART_H - 7 }]}>{t.toLocaleString('fr-FR').replace(/ /g, ' ')}</Text>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            {ticks.map((t) => <View key={t} style={[st.gridLine, { top: CHART_H - (t / ceil) * CHART_H }]} />)}
            <View style={st.bars}>
              {ledger.byMonth.map((m) => {
                const on = month === m.key;
                const dim = !!month && !on;
                return (
                  <Pressable key={m.key} onPress={() => onMonth(on ? null : m.key)} style={st.barCol} accessibilityLabel={`${m.label} : ${euros(m.total)}`}>
                    {({ hovered }: any) => (
                      <>
                        <Text style={[st.barValue, (hovered || on) && { color: E.encre }]}>{m.total > 0 ? euros(m.total) : ''}</Text>
                        <View style={[st.bar, { height: (m.total / ceil) * CHART_H, opacity: dim ? 0.35 : 1 }]}>
                          {(['onsite', 'owner', 'platform'] as Payer[]).map((p) => (
                            <View key={p} style={{ flex: m.split[p], backgroundColor: PAYER_COLORS[p] }} />
                          ))}
                        </View>
                      </>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <View style={st.monthRow}>
              {ledger.byMonth.map((m) => (
                <Text key={m.key} style={[st.monthLabel, month === m.key && { color: E.encre, fontFamily: FONTS.readableBold }]}>{m.short}</Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      <Pressable
        onPress={() => setAllHomes((v) => !v)}
        style={({ hovered }: any) => [st.card, hovered && { borderColor: '#D6CBB5' }]}
        accessibilityRole="button"
        accessibilityState={{ expanded: allHomes }}
        accessibilityLabel={allHomes ? 'Top logements, replier la liste' : 'Top logements, voir tous les logements'}
      >
        <View style={st.cardHead}>
          <Text style={st.cardTitle}>Top logements</Text>
          <View style={st.legend}>
            {PAYERS.map((p) => (
              <View key={p} style={st.legendItem}>
                <View style={[st.legendDot, { backgroundColor: PAYER_COLORS[p] }]} />
                <Text style={st.legendText}>{PAYER_NAMES[p]}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ marginTop: 8 }}>
          {homes.map((r, i) => {
            const on = propertyId === r.property?.id;
            return (
              <Pressable key={r.name} onPress={() => onProperty(on ? null : r.property?.id ?? null)} style={({ hovered }: any) => [st.rank, (on || hovered) && { backgroundColor: '#F7F1E4' }]}>
                <Text style={[st.rankN, i < 3 && st.rankTop]}>{i + 1}</Text>
                <View style={{ width: 170 }}>
                  <Text style={st.rankName} numberOfLines={1}>{r.name}</Text>
                  <Text style={st.rankMeta}>{r.stays} séjours · {r.nights} nuits</Text>
                </View>
                <View style={st.track}>
                  <View style={[st.trackFill, { width: `${(r.total / maxProp) * 100}%` }]}>
                    {PAYERS.map((p) => <View key={p} style={{ flex: r.split[p], backgroundColor: PAYER_COLORS[p] }} />)}
                  </View>
                </View>
                {r.missing > 0 ? <Text style={st.missing}>{r.missing} com. à saisir</Text> : <View style={{ width: 100 }} />}
                <Text style={[st.rankValue, { width: 90, textAlign: 'right' }]}>{euros(r.total)}</Text>
              </Pressable>
            );
          })}
        </View>
        {hidden > 0 && (
          <View style={st.more}>
            <Text style={st.moreText}>{allHomes ? 'Replier' : `Voir les ${ledger.byProperty.length} logements`}</Text>
            <MaterialCommunityIcons name={allHomes ? 'chevron-up' : 'chevron-down'} size={18} color={E.encre} />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 28 },
  label: { fontFamily: FONTS.readable, fontSize: 13, color: E.doux },
  big: { fontFamily: FONTS.stubSerif, fontSize: 48, color: E.encre, lineHeight: 52 },
  estimate: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: E.doux },
  kpis: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 0, paddingBottom: 4 },
  kpi: { borderLeftWidth: 1, borderLeftColor: '#DDD3BF', paddingHorizontal: 16, minWidth: 96 },
  kpiValue: { fontFamily: FONTS.readableBold, fontSize: 20, color: E.encre, fontVariant: ['tabular-nums'] },
  kpiLabel: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux },
  headNote: { fontFamily: FONTS.readable, fontSize: 13, color: E.doux, marginTop: -6 },
  envelopes: { flexDirection: 'row', gap: 16, marginTop: 4 },
  env: { flex: 1, minWidth: 0 },
  flapWrap: { height: 34, overflow: 'hidden', alignItems: 'center' },
  flap: { width: 0, height: 0, borderLeftWidth: 200, borderRightWidth: 200, borderBottomWidth: 34, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: E.kraftFonce },
  envBody: { backgroundColor: E.kraft, borderRadius: 4, borderTopLeftRadius: 0, borderTopRightRadius: 0, padding: 18, minHeight: 210, boxShadow: '0 2px 0 rgba(0,0,0,0.05), 0 8px 18px rgba(42,36,24,0.10)' } as any,
  stamp: { alignSelf: 'flex-start', borderWidth: 2.5, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(255,253,248,0.35)' },
  stampName: { fontFamily: FONTS.readableBold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
  stampValue: { fontFamily: FONTS.readableBold, fontSize: 26, fontVariant: ['tabular-nums'], lineHeight: 30 },
  envHint: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux, marginTop: 10 },
  envList: { marginTop: 10, gap: 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 28, borderBottomWidth: 1, borderBottomColor: 'rgba(107,99,85,0.18)', borderStyle: 'dashed' },
  lineName: { flex: 1, fontFamily: FONTS.readable, fontSize: 13, color: E.encre },
  lineMeta: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux, fontVariant: ['tabular-nums'] },
  lineValue: { fontFamily: FONTS.readableBold, fontSize: 13, color: E.encre, fontVariant: ['tabular-nums'] },
  none: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 13, color: E.doux },
  dot: { width: 8, height: 8, borderRadius: 4 },
  card: { backgroundColor: E.papier, borderRadius: 14, padding: 18, borderWidth: 1, borderColor: '#E6DFD1', marginTop: 6 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: FONTS.readableBold, fontSize: 15, color: E.encre },
  cardHint: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux },
  legend: { flexDirection: 'row', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontFamily: FONTS.readable, fontSize: 12, color: E.doux },
  chart: { flexDirection: 'row', marginTop: 26, gap: 8 },
  axis: { width: 44, height: CHART_H },
  tick: { position: 'absolute', right: 0, fontFamily: FONTS.readable, fontSize: 11, color: '#A79E8C', fontVariant: ['tabular-nums'] },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: E.grille },
  bars: { height: CHART_H, flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 6 },
  barCol: { flex: 1, height: CHART_H, justifyContent: 'flex-end', alignItems: 'center', cursor: 'pointer' as any },
  barValue: { fontFamily: FONTS.readableBold, fontSize: 11, color: E.doux, marginBottom: 4, fontVariant: ['tabular-nums'] },
  bar: { width: '70%', maxWidth: 46, borderTopLeftRadius: 4, borderTopRightRadius: 4, overflow: 'hidden', transitionProperty: 'opacity', transitionDuration: '150ms' } as any,
  monthRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 6, marginTop: 6 },
  monthLabel: { flex: 1, textAlign: 'center', fontFamily: FONTS.readable, fontSize: 12, color: E.doux },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 8 },
  rankN: { width: 18, fontFamily: FONTS.readableBold, fontSize: 13, color: '#A79E8C', fontVariant: ['tabular-nums'] },
  rankName: { fontFamily: FONTS.readableBold, fontSize: 13.5, color: E.encre },
  rankMeta: { fontFamily: FONTS.readable, fontSize: 11.5, color: E.doux, fontVariant: ['tabular-nums'] },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#F1EADC', overflow: 'hidden' },
  trackFill: { height: 10, borderRadius: 5, overflow: 'hidden', flexDirection: 'row' },
  missing: { width: 100, fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: '#9A6B12', textAlign: 'right' },
  rankTop: { color: E.encre },
  more: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#EEE7D8' },
  moreText: { fontFamily: FONTS.readableBold, fontSize: 13, color: E.encre },
  rankValue: { fontFamily: FONTS.readableBold, fontSize: 14, color: E.encre, fontVariant: ['tabular-nums'] },
});
