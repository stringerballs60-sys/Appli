import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Role } from '@/components/nav/web/model';
import { ROLE_INFO, RolesViewProps, accessOf, initials, pagesFor } from './model';

function Badge({ name, sub, role, onRemove }: { name: string; sub: string; role: Role; onRemove?: () => void }) {
  const info = ROLE_INFO[role];
  return (
    <View style={st.badgeWrap}>
      <View style={st.lanyard} />
      <View style={st.clip} />
      <View style={st.badge}>
        <View style={[st.band, { backgroundColor: info.color }]}>
          <MaterialCommunityIcons name={info.icon as any} size={14} color={role === 'manager' ? info.tint : '#FFFFFF'} />
          <Text style={[st.bandText, role === 'manager' && { color: info.tint }]}>{info.label.toUpperCase()}</Text>
        </View>
        <View style={st.hole} />
        <View style={[st.avatar, { backgroundColor: info.tint }]}>
          <Text style={[st.avatarText, { color: info.color }]}>{initials(name)}</Text>
        </View>
        <Text style={st.name} numberOfLines={1}>{name}</Text>
        <Text style={st.sub} numberOfLines={1}>{sub}</Text>
        <View style={st.pages}>
          {pagesFor(role).map((p) => (
            <View key={p.key} style={st.page}>
              <MaterialCommunityIcons name={p.icon as any} size={12} color="#5B6472" />
              <Text style={st.pageText}>{p.label}</Text>
              {accessOf(role, p.key) === 'read' && <MaterialCommunityIcons name="eye-outline" size={11} color="#8A93A3" />}
            </View>
          ))}
        </View>
        {onRemove && (
          <Pressable onPress={onRemove} style={({ hovered }: any) => [st.remove, hovered && { backgroundColor: '#F8E5E1' }]} accessibilityLabel={`Retirer ${name}`}>
            <MaterialCommunityIcons name="account-remove-outline" size={16} color="#B4453A" />
            <Text style={st.removeText}>Retirer</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function BadgesView({ ownerName, members, onInvite, onRemove }: RolesViewProps) {
  return (
    <View style={{ gap: 10 }}>
      <View style={st.grid}>
        <Badge name={ownerName} sub="Toi" role="manager" />
        {members.map((m) => <Badge key={m.id} name={m.member_name} sub={m.member_email} role={m.role} onRemove={() => onRemove(m)} />)}
        <Pressable onPress={() => onInvite('cleaner')} style={({ hovered }: any) => [st.blank, hovered && { borderColor: '#0F2240' }]} accessibilityLabel="Ajouter quelqu'un">
          <MaterialCommunityIcons name="account-plus-outline" size={28} color="#8A8272" />
          <Text style={st.blankText}>Badge vierge</Text>
          <Text style={st.blankSub}>Remplis le formulaire à droite</Text>
        </Pressable>
      </View>
      <Text style={st.legend}>
        <MaterialCommunityIcons name="eye-outline" size={12} color="#8A93A3" /> = consulte sans modifier
      </Text>
    </View>
  );
}

const st = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 26 },
  badgeWrap: { width: 230, alignItems: 'center' },
  lanyard: { width: 14, height: 30, backgroundColor: '#2F4A78', borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  clip: { width: 26, height: 10, borderRadius: 3, backgroundColor: '#A9AEB4', marginTop: -2 },
  badge: { width: 230, backgroundColor: '#FFFFFF', borderRadius: 14, alignItems: 'center', paddingBottom: 16, overflow: 'hidden', boxShadow: '0 2px 4px rgba(15,34,64,0.08), 0 12px 26px rgba(15,34,64,0.12)', marginTop: -2 } as any,
  band: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 34 },
  bandText: { fontFamily: FONTS.readableBold, fontSize: 11.5, color: '#FFFFFF', letterSpacing: 1 },
  hole: { position: 'absolute', top: 6, alignSelf: 'center', width: 0, height: 0 },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  avatarText: { fontFamily: FONTS.stubSerif, fontSize: 28 },
  name: { fontFamily: FONTS.readableBold, fontSize: 16, color: '#0F2240', marginTop: 10, paddingHorizontal: 12 },
  sub: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A93A3', marginTop: 1, paddingHorizontal: 12 },
  pages: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, marginTop: 12, paddingHorizontal: 12 },
  page: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#F4F1EA', borderRadius: 10, paddingHorizontal: 7, height: 22 },
  pageText: { fontFamily: FONTS.readable, fontSize: 11, color: '#3D4652' },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 14, height: 34, paddingHorizontal: 12, borderRadius: 8 },
  removeText: { fontFamily: FONTS.readableBold, fontSize: 12.5, color: '#B4453A' },
  blank: { width: 230, minHeight: 300, marginTop: 38, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: '#CFC6B4', alignItems: 'center', justifyContent: 'center', gap: 6 },
  blankText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#6B6355' },
  blankSub: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A8272' },
  legend: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A93A3' },
});
