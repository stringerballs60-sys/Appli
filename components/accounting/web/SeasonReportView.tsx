import { View, Text, Pressable, StyleSheet } from 'react-native';
import { FONTS } from '@/constants/typography';
import { ChannelBadge } from '@/components/ui/ChannelBadge';
import { CHANNEL_LABELS } from '@/constants/channels';
import { Payer } from '@/types';
import { ComptaViewProps, PAYER_COLORS, PAYER_NAMES, euros } from './model';

const R = {
  nuit: '#0F2240',
  or: '#E8CF7A',
  carte: '#FFFFFF',
  encre: '#0F2240',
  doux: '#5B6472',
  grille: '#E9E5DC',
};
const CHART_H = 200;

export function SeasonReportView({ ledger, year, month, onMonth, propertyId, onProperty }: ComptaViewProps) {
  const stays = ledger.lines.length;
  const perStay = stays ? ledger.total / stays : 0;
  const perNight = ledger.nights ? ledger.total / ledger.nights : 0;
  const max = Math.max(1, ...ledger.byMonth.map((m) => m.total));
  const step = max > 4000 ? 1000 : max > 2000 ? 500 : max > 800 ? 200 : 100;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).filter((_, i, a) => a.length <= 6 || i % 2 === 0);
  const ranked = ledger.byProperty.map((r) => ({ ...r, perNight: r.nights ? r.total / r.nights : 0 }));
  const maxProp = Math.max(1, ...ranked.map((r) => r.total));
  const channelTotal = ledger.byChannel.reduce((s, c) => s + c.total, 0);

  return (
    <View style={st.wrap}>
      <View style={st.hero}>
        <View style={{ flex: 1.3 }}>
          <Text style={st.heroLabel}>{month ? 'Recettes du mois' : `Recettes · saison ${year}`}</Text>
          <Text style={st.heroBig}>{euros(ledger.total)}</Text>
          {ledger.estimatedTotal > 0 && <Text style={st.heroNote}>dont ≈ {euros(ledger.estimatedTotal)} estimés d'après les tarifs</Text>}
        </View>
        {[
          ['Séjours', String(stays)],
          ['Nuits', String(ledger.nights)],
          ['Par séjour', euros(perStay)],
          ['Par nuit louée', euros(perNight)],
        ].map(([k, v]) => (
          <View key={k} style={st.kpi}>
            <Text style={st.kpiValue}>{v}</Text>
            <Text style={st.kpiLabel}>{k}</Text>
          </View>
        ))}
      </View>

      <View style={st.card}>
        <View style={st.cardHead}>
          <Text style={st.cardTitle}>Mois par mois</Text>
          <View style={st.legend}>
            {(['platform', 'owner', 'onsite'] as Payer[]).map((p) => (
              <View key={p} style={st.legendItem}>
                <View style={[st.legendDot, { backgroundColor: PAYER_COLORS[p] }]} />
                <Text style={st.legendText}>{PAYER_NAMES[p]} · {euros(ledger.split[p])}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={st.chart}>
          <View style={st.axis}>
            {ticks.slice().reverse().map((t) => (
              <Text key={t} style={[st.tick, { top: CHART_H - (t / top) * CHART_H - 7 }]}>{t.toLocaleString('fr-FR').replace(/ /g, ' ')}</Text>
            ))}
          </View>
          <View style={{ flex: 1 }}>
            {ticks.map((t) => <View key={t} style={[st.gridLine, { top: CHART_H - (t / top) * CHART_H }]} />)}
            <View style={st.bars}>
              {ledger.byMonth.map((m) => {
                const on = month === m.key;
                const dim = month && !on;
                return (
                  <Pressable key={m.key} onPress={() => onMonth(on ? null : m.key)} style={st.barCol} accessibilityLabel={`${m.label} : ${euros(m.total)}`}>
                    {({ hovered }: any) => (
                      <>
                        <Text style={[st.barValue, (hovered || on) && { color: R.encre }]}>{m.total > 0 ? euros(m.total) : ''}</Text>
                        <View style={[st.bar, { height: (m.total / top) * CHART_H, opacity: dim ? 0.35 : 1 }]}>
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
            <View style={st.months}>
              {ledger.byMonth.map((m) => (
                <Text key={m.key} style={[st.monthLabel, month === m.key && { color: R.encre, fontFamily: FONTS.readableBold }]}>{m.short}</Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 16 }}>
        <View style={[st.card, { flex: 1.6 }]}>
          <Text style={st.cardTitle}>Ce que rapporte chaque logement</Text>
          <View style={{ marginTop: 10 }}>
            {ranked.map((r, i) => {
              const on = propertyId === r.property?.id;
              return (
                <Pressable key={r.name} onPress={() => onProperty(on ? null : r.property?.id ?? null)} style={({ hovered }: any) => [st.rank, (hovered || on) && { backgroundColor: '#F7F4EC' }]}>
                  <Text style={st.rankN}>{i + 1}</Text>
                  <View style={{ width: 150 }}>
                    <Text style={st.rankName} numberOfLines={1}>{r.name}</Text>
                    <Text style={st.rankMeta}>{r.stays} séjours · {r.nights} nuits</Text>
                  </View>
                  <View style={st.rankTrack}>
                    <View style={[st.rankBar, { width: `${(r.total / maxProp) * 100}%`, backgroundColor: r.property?.color ?? '#999' }]} />
                  </View>
                  <View style={{ width: 92, alignItems: 'flex-end' }}>
                    <Text style={st.rankValue}>{euros(r.total)}</Text>
                    <Text style={st.rankMeta}>{euros(r.perNight)} / nuit</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={[st.card, { flex: 1 }]}>
          <Text style={st.cardTitle}>Versé par les plateformes</Text>
          <View style={{ marginTop: 12, gap: 12 }}>
            {ledger.byChannel.map((c) => (
              <View key={c.channel}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ChannelBadge channel={c.channel} size={18} />
                  <Text style={st.chName}>{CHANNEL_LABELS[c.channel]}</Text>
                  <Text style={st.chValue}>{euros(c.total)}</Text>
                </View>
                <View style={st.chTrack}>
                  <View style={[st.chBar, { width: `${channelTotal ? (c.total / channelTotal) * 100 : 0}%` }]} />
                </View>
                <Text style={st.rankMeta}>{c.stays} séjours · {channelTotal ? Math.round((c.total / channelTotal) * 100) : 0} %</Text>
              </View>
            ))}
            {ledger.byChannel.length === 0 && <Text style={st.rankMeta}>Aucun montant versé par une plateforme pour l'instant.</Text>}
          </View>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 24, gap: 16 },
  hero: { backgroundColor: R.nuit, borderRadius: 16, padding: 22, flexDirection: 'row', alignItems: 'flex-end', gap: 18 },
  heroLabel: { fontFamily: FONTS.readable, fontSize: 13, color: '#AEB9CD' },
  heroBig: { fontFamily: FONTS.stubSerif, fontSize: 52, color: R.or, lineHeight: 56 },
  heroNote: { fontFamily: FONTS.readable, fontStyle: 'italic', fontSize: 12, color: '#AEB9CD' },
  kpi: { flex: 1, borderLeftWidth: 1, borderLeftColor: 'rgba(174,185,205,0.25)', paddingLeft: 14 },
  kpiValue: { fontFamily: FONTS.readableBold, fontSize: 22, color: '#FFFFFF', fontVariant: ['tabular-nums'] },
  kpiLabel: { fontFamily: FONTS.readable, fontSize: 12, color: '#AEB9CD' },
  card: { backgroundColor: R.carte, borderRadius: 14, padding: 18, boxShadow: '0 1px 2px rgba(15,34,64,0.06), 0 4px 14px rgba(15,34,64,0.05)' } as any,
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: FONTS.readableBold, fontSize: 15, color: R.encre },
  legend: { flexDirection: 'row', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 2 },
  legendText: { fontFamily: FONTS.readable, fontSize: 12, color: R.doux, fontVariant: ['tabular-nums'] },
  chart: { flexDirection: 'row', marginTop: 26, gap: 8 },
  axis: { width: 44, height: CHART_H },
  tick: { position: 'absolute', right: 0, fontFamily: FONTS.readable, fontSize: 11, color: '#9AA1AC', fontVariant: ['tabular-nums'] },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: R.grille },
  bars: { height: CHART_H, flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: 6 },
  barCol: { flex: 1, height: CHART_H, justifyContent: 'flex-end', alignItems: 'center', cursor: 'pointer' as any },
  barValue: { fontFamily: FONTS.readableBold, fontSize: 11, color: R.doux, marginBottom: 4, fontVariant: ['tabular-nums'] },
  bar: { width: '70%', maxWidth: 46, borderTopLeftRadius: 4, borderTopRightRadius: 4, overflow: 'hidden', flexDirection: 'column', transitionProperty: 'opacity', transitionDuration: '150ms' } as any,
  months: { flexDirection: 'row', gap: 12, paddingHorizontal: 6, marginTop: 6 },
  monthLabel: { flex: 1, textAlign: 'center', fontFamily: FONTS.readable, fontSize: 12, color: R.doux },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 8 },
  rankN: { width: 18, fontFamily: FONTS.readableBold, fontSize: 13, color: '#9AA1AC', fontVariant: ['tabular-nums'] },
  rankName: { fontFamily: FONTS.readableBold, fontSize: 13.5, color: R.encre },
  rankMeta: { fontFamily: FONTS.readable, fontSize: 11.5, color: R.doux, fontVariant: ['tabular-nums'] },
  rankTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#F1EEE6', overflow: 'hidden' },
  rankBar: { height: 10, borderRadius: 5 },
  rankValue: { fontFamily: FONTS.readableBold, fontSize: 14, color: R.encre, fontVariant: ['tabular-nums'] },
  chName: { flex: 1, fontFamily: FONTS.readableBold, fontSize: 13.5, color: R.encre },
  chValue: { fontFamily: FONTS.readableBold, fontSize: 14, color: R.encre, fontVariant: ['tabular-nums'] },
  chTrack: { height: 6, borderRadius: 3, backgroundColor: '#F1EEE6', marginTop: 6, marginBottom: 4, overflow: 'hidden' },
  chBar: { height: 6, borderRadius: 3, backgroundColor: PAYER_COLORS.platform },
});
