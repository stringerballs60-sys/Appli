import { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { useReservations } from '@/hooks/useReservations';
import { useProperties } from '@/hooks/useProperties';
import { getCurrentSeason } from '@/constants/season';
import { Property, Reservation } from '@/types';
import { buildLedger, downloadText, ledgerCsv, monthLabel, seasonYears } from './model';
import { CompletePanel } from './CompletePanel';
import { EnvelopesView } from './EnvelopesView';

const NUIT = '#0F2240';

export function WebAccounting() {
  const router = useRouter();
  const { data: reservations, isLoading, isError, refetch } = useReservations({ kind: 'stay' });
  const { data: properties } = useProperties();
  const [year, setYear] = useState<number>(getCurrentSeason().year);
  const [month, setMonth] = useState<string | null>(null);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [withEstimates, setWithEstimates] = useState(true);

  const propertiesById = useMemo(() => new Map<string, Property>((properties ?? []).map((p) => [p.id, p])), [properties]);
  const years = useMemo(() => {
    const ys = seasonYears(reservations ?? []);
    if (!ys.includes(year)) ys.push(year);
    return ys.sort((a, b) => a - b);
  }, [reservations, year]);
  useEffect(() => { setMonth(null); }, [year]);

  const ledger = useMemo(
    () => buildLedger(reservations ?? [], propertiesById, year, { month, propertyId, withEstimates }),
    [reservations, propertiesById, year, month, propertyId, withEstimates]
  );
  const seasonLedger = useMemo(
    () => buildLedger(reservations ?? [], propertiesById, year, { propertyId: null, withEstimates }),
    [reservations, propertiesById, year, withEstimates]
  );

  const openResa = (r: Reservation) => router.push(`/(app)/reservations/edit/${r.id}` as any);
  const exportCsv = () => downloadText(`kaza-compta-${year}${month ? `-${month.slice(5)}` : ''}.csv`, ledgerCsv(ledger.lines));
  const propertyName = propertyId ? propertiesById.get(propertyId)?.name : null;

  const props = { ledger, year, month, onMonth: setMonth, onOpen: openResa, propertyId, onProperty: setPropertyId };

  return (
    <View style={st.root}>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>Comptabilité</Text>
          <Text style={st.sub}>
            {ledger.lines.length} séjour{ledger.lines.length > 1 ? 's' : ''} · {ledger.nights} nuits
            {month ? ` · ${monthLabel(month)}` : ` · saison ${year}`}
            {propertyName ? ` · ${propertyName}` : ''}
          </Text>
        </View>
        <View style={st.years}>
          {years.map((y) => (
            <Pressable key={y} onPress={() => setYear(y)} style={[st.year, y === year && st.yearOn]}>
              <Text style={[st.yearText, y === year && { color: NUIT }]}>{y}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => setWithEstimates((v) => !v)}
          style={st.toggle}
          accessibilityRole="switch"
          accessibilityState={{ checked: withEstimates }}
        >
          <View style={[st.switch, withEstimates && st.switchOn]}>
            <View style={[st.knob, withEstimates && { transform: [{ translateX: 14 }] }, { transitionProperty: 'transform', transitionDuration: '150ms' } as any]} />
          </View>
          <Text style={st.toggleText}>Compter les ménages d'après les tarifs</Text>
        </Pressable>
      </View>

      {(month || propertyId) && (
        <View style={st.filters}>
          {month && (
            <Pressable onPress={() => setMonth(null)} style={st.filterChip}>
              <Text style={st.filterText}>{monthLabel(month)}</Text>
              <MaterialCommunityIcons name="close" size={14} color={NUIT} />
            </Pressable>
          )}
          {propertyId && (
            <Pressable onPress={() => setPropertyId(null)} style={st.filterChip}>
              <Text style={st.filterText}>{propertyName}</Text>
              <MaterialCommunityIcons name="close" size={14} color={NUIT} />
            </Pressable>
          )}
        </View>
      )}

      <View style={st.body}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {isLoading ? (
            <ActivityIndicator style={{ marginTop: 60 }} color={NUIT} />
          ) : isError ? (
            <View style={st.empty}>
              <Text style={st.emptyText}>Impossible de charger les réservations.</Text>
              <Pressable onPress={() => refetch()} style={st.retry}><Text style={st.retryText}>Réessayer</Text></Pressable>
            </View>
          ) : seasonLedger.lines.length === 0 ? (
            <View style={st.empty}><Text style={st.emptyText}>Aucun séjour en {year}.</Text></View>
          ) : (
            <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
              <EnvelopesView {...props} />
            </ScrollView>
          )}
        </View>
        <CompletePanel ledger={ledger} year={year} onExport={exportCsv} />
      </View>

    </View>
  );
}


const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F1EA' },
  top: { backgroundColor: NUIT, flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 24, height: 68 },
  title: { fontFamily: FONTS.readableBold, fontSize: 20, color: '#FFFFFF' },
  sub: { fontFamily: FONTS.readable, fontSize: 13, color: '#AEB9CD', marginTop: 1 },
  years: { flexDirection: 'row', gap: 4, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 9, padding: 3 },
  year: { paddingHorizontal: 12, height: 32, borderRadius: 7, justifyContent: 'center' },
  yearOn: { backgroundColor: '#E8CF7A' },
  yearText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#D3DAE6', fontVariant: ['tabular-nums'] },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40 },
  switch: { width: 32, height: 18, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.2)', padding: 2 },
  switchOn: { backgroundColor: '#1E7A78' },
  knob: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#FFFFFF' },
  toggleText: { fontFamily: FONTS.readable, fontSize: 13, color: '#D3DAE6' },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 24, paddingTop: 12 },
  filterChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 12, height: 30, borderWidth: 1, borderColor: '#DDD5C5' },
  filterText: { fontFamily: FONTS.readableBold, fontSize: 13, color: NUIT },
  body: { flex: 1, flexDirection: 'row' },
  empty: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyText: { fontFamily: FONTS.readable, fontSize: 15, color: '#6B6355' },
  retry: { backgroundColor: NUIT, borderRadius: 8, paddingHorizontal: 16, height: 36, justifyContent: 'center' },
  retryText: { fontFamily: FONTS.readableBold, color: '#FFFFFF' },
});
