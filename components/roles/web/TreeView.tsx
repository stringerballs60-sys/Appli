import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { MemberRole, ROLE_INFO, RolesViewProps, initials } from './model';

const BRANCHES: MemberRole[] = ['cleaner', 'comptable'];
const LINE = '#B9AE98';

export function TreeView({ ownerName, members, onInvite, onRemove }: RolesViewProps) {
  return (
    <View style={st.wrap}>
      <View style={st.root}>
        <View style={st.crown}><MaterialCommunityIcons name="crown-outline" size={18} color="#E8CF7A" /></View>
        <Text style={st.rootName}>{ownerName}</Text>
        <Text style={st.rootRole}>Gérant · voit et modifie tout</Text>
      </View>
      <View style={st.trunk} />
      <View style={st.crossbar} />
      <View style={st.branches}>
        {BRANCHES.map((r) => {
          const info = ROLE_INFO[r];
          const people = members.filter((m) => m.role === r);
          return (
            <View key={r} style={st.branch}>
              <View style={st.drop} />
              <View style={[st.group, { borderColor: info.color }]}>
                <View style={st.groupHead}>
                  <MaterialCommunityIcons name={info.icon as any} size={18} color={info.color} />
                  <Text style={[st.groupTitle, { color: info.color }]}>{info.plural}</Text>
                  <Text style={st.groupCount}>{people.length}</Text>
                </View>
                <Text style={st.summary}>{info.summary}</Text>
              </View>
              <View style={st.leaves}>
                {people.map((m) => (
                  <View key={m.id} style={st.leafRow}>
                    <View style={st.twig} />
                    <View style={st.leaf}>
                      <View style={[st.avatar, { backgroundColor: info.tint }]}><Text style={[st.avatarText, { color: info.color }]}>{initials(m.member_name)}</Text></View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={st.name} numberOfLines={1}>{m.member_name}</Text>
                        <Text style={st.email} numberOfLines={1}>{m.member_email}</Text>
                      </View>
                      <Pressable onPress={() => onRemove(m)} style={({ hovered }: any) => [st.remove, hovered && { backgroundColor: '#F8E5E1' }]} accessibilityLabel={`Retirer ${m.member_name}`}>
                        <MaterialCommunityIcons name="close" size={16} color="#B4453A" />
                      </Pressable>
                    </View>
                  </View>
                ))}
                <View style={st.leafRow}>
                  <View style={st.twig} />
                  <Pressable onPress={() => onInvite(r)} style={({ hovered }: any) => [st.add, hovered && { borderColor: info.color }]}>
                    <MaterialCommunityIcons name="plus" size={16} color={info.color} />
                    <Text style={[st.addText, { color: info.color }]}>Ajouter {r === 'cleaner' ? 'une aide ménagère' : 'un comptable'}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 8 },
  root: { backgroundColor: '#0F2240', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 28, alignItems: 'center', minWidth: 260 },
  crown: { position: 'absolute', top: -14, width: 28, height: 28, borderRadius: 14, backgroundColor: '#0F2240', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#F4F1EA' },
  rootName: { fontFamily: FONTS.stubSerif, fontSize: 28, color: '#FFFFFF' },
  rootRole: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#AEB9CD' },
  trunk: { width: 2, height: 28, backgroundColor: LINE },
  crossbar: { width: '50%', height: 2, backgroundColor: LINE },
  branches: { flexDirection: 'row', width: '100%', maxWidth: 920 },
  branch: { flex: 1, alignItems: 'center', paddingHorizontal: 14 },
  drop: { width: 2, height: 22, backgroundColor: LINE },
  group: { alignSelf: 'stretch', backgroundColor: '#FFFDF8', borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 6 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  groupTitle: { flex: 1, fontFamily: FONTS.readableBold, fontSize: 16 },
  groupCount: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#8A8272' },
  summary: { fontFamily: FONTS.readable, fontSize: 12.5, color: '#5B6472', lineHeight: 17 },
  leaves: { alignSelf: 'stretch', marginLeft: 22, borderLeftWidth: 2, borderLeftColor: LINE, paddingTop: 6 },
  leafRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  twig: { width: 18, height: 2, backgroundColor: LINE },
  leaf: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 10, boxShadow: '0 1px 2px rgba(15,34,64,0.06), 0 4px 10px rgba(15,34,64,0.06)' } as any,
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.readableBold, fontSize: 13 },
  name: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#0F2240' },
  email: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A93A3' },
  remove: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  add: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFC6B4', paddingHorizontal: 12 },
  addText: { fontFamily: FONTS.readableBold, fontSize: 13 },
});
