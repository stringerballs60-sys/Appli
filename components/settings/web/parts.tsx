import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { APP_VERSION, MAX_MAX, MAX_MIN, SHORTCUTS, Settings } from './useSettings';

const INK = '#1E2A38';
const SOFT = '#6B6355';

export function NameField({ s }: { s: Settings }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={p.label}>Nom affiché</Text>
      <View style={p.row}>
        <TextInput
          value={s.name}
          onChangeText={s.setName}
          onSubmitEditing={s.saveName}
          placeholder="Ton nom"
          placeholderTextColor="#A39C8C"
          style={[p.input, { flex: 1, outlineStyle: 'none' } as any]}
          accessibilityLabel="Nom affiché"
        />
        <Pressable onPress={s.saveName} disabled={!s.nameChanged || s.savingName} style={[p.btn, (!s.nameChanged || s.savingName) && { opacity: 0.35 }]}>
          <Text style={p.btnText}>{s.savingName ? '…' : 'Enregistrer'}</Text>
        </Pressable>
      </View>
      {!!s.nameMsg && <Text style={p.msg}>{s.nameMsg}</Text>}
    </View>
  );
}

export function PasswordLink({ s }: { s: Settings }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={p.label}>Mot de passe</Text>
      <Pressable onPress={s.sendPasswordLink} disabled={s.sendingLink} style={({ hovered }: any) => [p.ghost, hovered && { backgroundColor: '#F1ECDF' }]}>
        <MaterialCommunityIcons name="email-lock-outline" size={17} color={INK} />
        <Text style={p.ghostText}>{s.sendingLink ? 'Envoi…' : 'Recevoir un lien pour le changer'}</Text>
      </Pressable>
      {!!s.linkMsg && <Text style={p.msg}>{s.linkMsg}</Text>}
    </View>
  );
}

export function Stepper({ s, dark }: { s: Settings; dark?: boolean }) {
  const btn = (d: number, icon: string, disabled: boolean, label: string) => (
    <Pressable onPress={() => s.setMaxPerDay(s.maxPerDay + d)} disabled={disabled} style={({ pressed }: any) => [p.stepBtn, dark && { borderColor: '#4A4A4A' }, disabled && { opacity: 0.3 }, pressed && { transform: [{ scale: 0.94 }] }]} accessibilityLabel={label}>
      <MaterialCommunityIcons name={icon as any} size={18} color={dark ? '#F2F2F2' : INK} />
    </Pressable>
  );
  return (
    <View style={{ gap: 6 }}>
      <View style={p.stepRow}>
        {btn(-1, 'minus', s.maxPerDay <= MAX_MIN, 'Un ménage de moins par jour')}
        <Text style={[p.stepValue, dark && { color: '#F2F2F2' }]}>{s.maxPerDay}</Text>
        {btn(1, 'plus', s.maxPerDay >= MAX_MAX, 'Un ménage de plus par jour')}
        <Text style={[p.stepUnit, dark && { color: '#BDBDBD' }]}>ménage{s.maxPerDay > 1 ? 's' : ''} max. par jour</Text>
      </View>
      <Text style={[p.help, dark && { color: '#A8A8A8' }]}>Le planning ménage étale la charge pour ne jamais dépasser ce nombre.{s.maxMsg ? ` ${s.maxMsg}` : ''}</Text>
    </View>
  );
}

export function Seasons({ s }: { s: Settings }) {
  return (
    <View style={{ gap: 6 }}>
      {s.seasons.map((x) => (
        <View key={x.year} style={p.seasonRow}>
          <Text style={[p.seasonYear, x.current && { color: '#9A6B12' }]}>{x.year}</Text>
          <Text style={p.seasonDates}>{x.label}</Text>
          {x.current && <Text style={p.now}>en cours</Text>}
        </View>
      ))}
      <Text style={p.help}>Le calendrier, le planning ménage et la compta s'arrêtent à la fin de saison.</Text>
    </View>
  );
}

export function Ical({ s }: { s: Settings }) {
  return (
    <View style={p.ical}>
      <MaterialCommunityIcons name={s.icalPaused ? 'pause-circle-outline' : 'sync'} size={20} color={s.icalPaused ? '#9A6B12' : '#1E7A78'} />
      <View style={{ flex: 1 }}>
        <Text style={p.icalTitle}>{s.icalPaused ? 'Synchronisation iCal en pause' : 'Synchronisation iCal active'}</Text>
        <Text style={p.help}>Les réservations se saisissent à la main en attendant de corriger l'import des blocages Airbnb.</Text>
      </View>
    </View>
  );
}

export function Shortcuts({ s }: { s: Settings }) {
  return (
    <View style={{ gap: 4 }}>
      {SHORTCUTS.map((c) => (
        <Pressable key={c.key} onPress={() => s.go(c.href)} style={({ hovered }: any) => [p.short, hovered && { backgroundColor: 'rgba(15,34,64,0.04)' }]}>
          <MaterialCommunityIcons name={c.icon as any} size={19} color={INK} />
          <View style={{ flex: 1 }}>
            <Text style={p.shortTitle}>{c.label}</Text>
            <Text style={p.help}>{c.hint}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={18} color="#A39C8C" />
        </Pressable>
      ))}
    </View>
  );
}

export function AppInfo({ s }: { s: Settings }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={p.infoRow}><Text style={p.infoKey}>Version</Text><Text style={p.infoVal}>{APP_VERSION} · ordinateur</Text></View>
      <View style={p.infoRow}><Text style={p.infoKey}>Compte</Text><Text style={p.infoVal}>{s.email}</Text></View>
      <Pressable onPress={s.signOut} style={({ hovered }: any) => [p.logout, hovered && { backgroundColor: '#F8E5E1' }]}>
        <MaterialCommunityIcons name="logout" size={17} color="#B4453A" />
        <Text style={p.logoutText}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

const p = StyleSheet.create({
  label: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#3D4652' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { height: 42, borderRadius: 8, borderWidth: 1, borderColor: '#DDD5C5', backgroundColor: '#FFFFFF', paddingHorizontal: 12, fontFamily: FONTS.readable, fontSize: 14, color: INK },
  btn: { height: 42, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#0F2240', justifyContent: 'center' },
  btnText: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#FFFFFF' },
  msg: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#1E7A78' },
  ghost: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', height: 40, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#DDD5C5' },
  ghostText: { fontFamily: FONTS.readableBold, fontSize: 13, color: INK },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: '#CFC6B4', alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: FONTS.stubSerif, fontSize: 40, color: INK, minWidth: 28, textAlign: 'center', fontVariant: ['tabular-nums'] },
  stepUnit: { fontFamily: FONTS.readable, fontSize: 14, color: SOFT },
  help: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#8A8272', lineHeight: 17 },
  seasonRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  seasonYear: { fontFamily: FONTS.stubSerif, fontSize: 26, color: INK, width: 64 },
  seasonDates: { fontFamily: FONTS.readable, fontSize: 14, color: '#3D4652' },
  now: { fontFamily: FONTS.readableBold, fontSize: 11, color: '#9A6B12', textTransform: 'uppercase', letterSpacing: 0.6 },
  ical: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  icalTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK, marginBottom: 2 },
  short: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 8 },
  shortTitle: { fontFamily: FONTS.readableBold, fontSize: 14, color: INK },
  infoRow: { flexDirection: 'row', gap: 12 },
  infoKey: { width: 70, fontFamily: FONTS.readable, fontSize: 13, color: '#8A8272' },
  infoVal: { flex: 1, fontFamily: FONTS.readableBold, fontSize: 13, color: INK },
  logout: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', height: 40, paddingHorizontal: 12, borderRadius: 8, marginTop: 4 },
  logoutText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#B4453A' },
});
