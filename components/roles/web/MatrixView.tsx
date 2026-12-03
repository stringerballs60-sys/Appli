import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Role } from '@/components/nav/web/model';
import { Access, PAGES, ROLE_INFO, RolesViewProps, accessOf, initials } from './model';

const CELL = 74;

function Mark({ a }: { a: Access }) {
  if (a === 'full') return <View style={[st.mark, st.full]}><MaterialCommunityIcons name="check" size={15} color="#FFFFFF" /></View>;
  if (a === 'read') return <View style={[st.mark, st.read]}><MaterialCommunityIcons name="eye-outline" size={14} color="#3E6E9C" /></View>;
  return <View style={st.none} />;
}

function Line({ name, sub, role, onRemove }: { name: string; sub: string; role: Role; onRemove?: () => void }) {
  const info = ROLE_INFO[role];
  return (
    <View style={st.row}>
      <View style={st.who}>
        <View style={[st.avatar, { backgroundColor: info.tint }]}><Text style={[st.avatarText, { color: info.color }]}>{initials(name)}</Text></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.name} numberOfLines={1}>{name}</Text>
          <Text style={[st.role, { color: info.color }]}>{info.label}</Text>
          {!!sub && <Text style={st.email} numberOfLines={1}>{sub}</Text>}
        </View>
        {onRemove ? (
          <Pressable onPress={onRemove} style={({ hovered }: any) => [st.remove, hovered && { backgroundColor: '#F8E5E1' }]} accessibilityLabel={`Retirer ${name}`}>
            <MaterialCommunityIcons name="account-remove-outline" size={17} color="#B4453A" />
          </Pressable>
        ) : <View style={{ width: 36 }} />}
      </View>
      {PAGES.map((p) => <View key={p.key} style={st.cell}><Mark a={accessOf(role, p.key)} /></View>)}
    </View>
  );
}

export function MatrixView({ ownerName, members, onRemove }: RolesViewProps) {
  return (
    <View style={{ gap: 12 }}>
      <View style={st.table}>
        <View style={[st.row, st.head]}>
          <View style={st.who}><Text style={st.th}>Personne</Text></View>
          {PAGES.map((p) => (
            <View key={p.key} style={st.cell}>
              <MaterialCommunityIcons name={p.icon as any} size={17} color="#5B6472" />
              <Text style={st.thPage} numberOfLines={2}>{p.label}</Text>
            </View>
          ))}
        </View>
        <Line name={ownerName} sub="toi" role="manager" />
        {members.map((m) => <Line key={m.id} name={m.member_name} sub={m.member_email} role={m.role} onRemove={() => onRemove(m)} />)}
        {members.length === 0 && <Text style={st.empty}>Personne d'autre pour l'instant. Ajoute une aide ménagère ou un comptable avec le formulaire à droite.</Text>}
      </View>
      <View style={st.legend}>
        <Mark a="full" /><Text style={st.legendText}>voit et modifie</Text>
        <Mark a="read" /><Text style={st.legendText}>consulte sans modifier</Text>
        <Mark a="none" /><Text style={st.legendText}>pas d'accès</Text>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  table: { backgroundColor: '#FFFDF8', borderRadius: 14, borderWidth: 1, borderColor: '#E6DFD1', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 58, borderBottomWidth: 1, borderBottomColor: '#F0EADD' },
  head: { minHeight: 70, backgroundColor: '#F7F2E7' },
  who: { width: 280, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  th: { fontFamily: FONTS.readableBold, fontSize: 12, color: '#5B6472', textTransform: 'uppercase', letterSpacing: 0.5 },
  cell: { width: CELL, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 6 },
  thPage: { fontFamily: FONTS.readableBold, fontSize: 10.5, color: '#3D4652', textAlign: 'center' },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 13 },
  name: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#0F2240' },
  role: { fontFamily: FONTS.readable, fontSize: 12 },
  email: { fontFamily: FONTS.readable, fontSize: 11.5, color: '#8A93A3' },
  remove: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  full: { backgroundColor: '#1E7A78' },
  read: { backgroundColor: '#E2EDF6' },
  none: { width: 8, height: 2, borderRadius: 1, backgroundColor: '#D8D0C0' },
  empty: { fontFamily: FONTS.readable, fontSize: 13, color: '#8A8272', padding: 16 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendText: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginRight: 10 },
});
