import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FONTS } from '@/constants/typography';
import { Alert } from '@/utils/alert';
import { useAuthStore } from '@/stores/authStore';
import { useInviteMember, useRemoveMember, useTeamMembers } from '@/hooks/useRoles';
import { TeamMember } from '@/types';
import { MemberRole, ROLES_VIEWS, ROLE_INFO, RolesView, pagesFor } from './model';
import { BadgesView } from './BadgesView';
import { MatrixView } from './MatrixView';
import { TreeView } from './TreeView';

const NUIT = '#0F2240';
const VIEW_STORE = 'kaza_roles_view';
const ROLES: MemberRole[] = ['cleaner', 'comptable'];

function InvitePanel({ role, onRole }: { role: MemberRole; onRole: (r: MemberRole) => void }) {
  const invite = useInviteMember();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ name: string; email: string } | null>(null);

  const submit = async () => {
    if (!name.trim()) return setError('Le nom est obligatoire.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("L'e-mail n'a pas l'air valide.");
    if (password.length < 6) return setError('Le mot de passe doit faire au moins 6 caractères.');
    setError('');
    try {
      await invite.mutateAsync({ email: email.trim(), password, fullName: name.trim(), role });
      setCreated({ name: name.trim(), email: email.trim() });
      setName(''); setEmail(''); setPassword('');
    } catch (e: any) {
      setError(e?.message ?? 'Impossible de créer le compte.');
    }
  };

  const info = ROLE_INFO[role];
  return (
    <ScrollView style={st.panel} contentContainerStyle={{ padding: 20, gap: 14 }}>
      <Text style={st.panelTitle}>Ajouter quelqu'un</Text>
      <View style={st.roleSwitch}>
        {ROLES.map((r) => (
          <Pressable key={r} onPress={() => onRole(r)} style={[st.roleBtn, role === r && { backgroundColor: ROLE_INFO[r].color }]} accessibilityState={{ selected: role === r }}>
            <MaterialCommunityIcons name={ROLE_INFO[r].icon as any} size={16} color={role === r ? '#FFFFFF' : ROLE_INFO[r].color} />
            <Text style={[st.roleBtnText, { color: role === r ? '#FFFFFF' : ROLE_INFO[r].color }]}>{ROLE_INFO[r].label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={[st.sees, { backgroundColor: info.tint }]}>
        <Text style={st.seesTitle}>Ce qu'elle verra</Text>
        <Text style={st.seesText}>{pagesFor(role).map((p) => p.label).join(' · ')}</Text>
      </View>

      {[
        ['Nom', name, setName, 'Prénom Nom', false],
        ['E-mail', email, setEmail, 'adresse@exemple.fr', false],
      ].map(([label, value, set, ph]) => (
        <View key={label as string} style={{ gap: 5 }}>
          <Text style={st.label}>{label as string}</Text>
          <TextInput value={value as string} onChangeText={set as any} placeholder={ph as string} placeholderTextColor="#A39C8C" autoCapitalize="none" style={[st.input, { outlineStyle: 'none' } as any]} />
        </View>
      ))}
      <View style={{ gap: 5 }}>
        <Text style={st.label}>Mot de passe de départ</Text>
        <View style={st.pwRow}>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry={!show} placeholder="6 caractères minimum" placeholderTextColor="#A39C8C" onSubmitEditing={submit} style={[st.input, { flex: 1, outlineStyle: 'none' } as any]} />
          <Pressable onPress={() => setShow((v) => !v)} style={st.eye} accessibilityLabel={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
            <MaterialCommunityIcons name={show ? 'eye-off-outline' : 'eye-outline'} size={19} color="#6B6355" />
          </Pressable>
        </View>
        <Text style={st.help}>Donne-le-lui de vive voix, elle pourra le changer ensuite.</Text>
      </View>

      {!!error && <Text style={st.error}>{error}</Text>}
      <Pressable onPress={submit} disabled={invite.isPending} style={({ pressed }: any) => [st.submit, { backgroundColor: info.color }, invite.isPending && { opacity: 0.5 }, pressed && { transform: [{ scale: 0.98 }] }]}>
        <Text style={st.submitText}>{invite.isPending ? 'Création…' : `Créer le compte ${role === 'cleaner' ? "d'aide ménagère" : 'de comptable'}`}</Text>
      </Pressable>
      {created && (
        <View style={st.created}>
          <MaterialCommunityIcons name="check-circle" size={18} color="#1E7A78" />
          <Text style={st.createdText}>
            Compte créé pour <Text style={{ fontFamily: FONTS.readableBold }}>{created.name}</Text>. Elle doit confirmer son adresse ({created.email}) avant de se connecter.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

export function WebRoles() {
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const { data: members, isLoading, isError, refetch } = useTeamMembers();
  const remove = useRemoveMember();
  const [view, setView] = useState<RolesView>('badges');
  const [role, setRole] = useState<MemberRole>('cleaner');

  useEffect(() => {
    AsyncStorage.getItem(VIEW_STORE).then((v) => {
      if (v === 'badges' || v === 'matrix' || v === 'tree') setView(v);
    }).catch(() => {});
  }, []);
  const chooseView = (v: RolesView) => { setView(v); AsyncStorage.setItem(VIEW_STORE, v).catch(() => {}); };

  const onRemove = (m: TeamMember) =>
    Alert.alert(`Retirer ${m.member_name} ?`, "Elle n'aura plus accès à KAZA. Son compte reste créé : tu pourras la rajouter plus tard.", [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Retirer', style: 'destructive', onPress: () => remove.mutate(m.member_id) },
    ]);

  const list = members ?? [];
  const ownerName = profile?.full_name || user?.email?.split('@')[0] || 'Moi';
  const props = { ownerName, members: list, onInvite: setRole, onRemove };

  return (
    <View style={st.root}>
      <View style={st.top}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>Rôles</Text>
          <Text style={st.sub}>
            {list.length === 0 ? 'Tu travailles seul pour l’instant' : `${list.length} personne${list.length > 1 ? 's' : ''} dans l'équipe`}
            {ROLES.map((r) => {
              const n = list.filter((m) => m.role === r).length;
              return n ? ` · ${n} ${n > 1 ? ROLE_INFO[r].plural.toLowerCase() : ROLE_INFO[r].label.toLowerCase()}` : '';
            }).join('')}
          </Text>
        </View>
      </View>
      <View style={st.body}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 24, paddingBottom: 90 }}>
          {isLoading ? <ActivityIndicator color={NUIT} style={{ marginTop: 60 }} />
            : isError ? (
              <View style={st.center}>
                <Text style={st.centerText}>Impossible de charger l'équipe.</Text>
                <Pressable onPress={() => refetch()} style={st.retry}><Text style={st.retryText}>Réessayer</Text></Pressable>
              </View>
            ) : view === 'matrix' ? <MatrixView {...props} />
            : view === 'tree' ? <TreeView {...props} />
            : <BadgesView {...props} />}
        </ScrollView>
        <InvitePanel role={role} onRole={setRole} />
      </View>
      <View style={st.switcher}>
        <Text style={st.switchLabel}>Version à tester :</Text>
        {ROLES_VIEWS.map((v) => (
          <Pressable key={v.key} onPress={() => chooseView(v.key)} style={[st.switchBtn, view === v.key && st.switchOn]}>
            <Text style={[st.switchText, view === v.key && { color: '#FFFFFF' }]}>{v.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F1EA' },
  top: { backgroundColor: NUIT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, height: 68 },
  title: { fontFamily: FONTS.readableBold, fontSize: 20, color: '#FFFFFF' },
  sub: { fontFamily: FONTS.readable, fontSize: 13, color: '#AEB9CD', marginTop: 1 },
  body: { flex: 1, flexDirection: 'row' },
  panel: { width: 360, flexGrow: 0, flexShrink: 0, backgroundColor: '#FFFDF8', borderLeftWidth: 1, borderLeftColor: '#E6DFD1' },
  panelTitle: { fontFamily: FONTS.readableBold, fontSize: 18, color: NUIT },
  roleSwitch: { flexDirection: 'row', gap: 6 },
  roleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 38, borderRadius: 8, borderWidth: 1, borderColor: '#E1D8C6' },
  roleBtnText: { fontFamily: FONTS.readableBold, fontSize: 13 },
  sees: { borderRadius: 10, padding: 12, gap: 4 },
  seesTitle: { fontFamily: FONTS.readableBold, fontSize: 12, color: NUIT, textTransform: 'uppercase', letterSpacing: 0.5 },
  seesText: { fontFamily: FONTS.readable, fontSize: 13, color: '#3D4652', lineHeight: 18 },
  label: { fontFamily: FONTS.readableBold, fontSize: 13, color: '#3D4652' },
  input: { height: 42, borderRadius: 8, borderWidth: 1, borderColor: '#DDD5C5', backgroundColor: '#FFFFFF', paddingHorizontal: 12, fontFamily: FONTS.readable, fontSize: 14, color: NUIT },
  pwRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eye: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  help: { fontFamily: FONTS.readable, fontSize: 12, color: '#8A8272' },
  error: { fontFamily: FONTS.readable, fontSize: 13, color: '#B4453A' },
  submit: { height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontFamily: FONTS.readableBold, fontSize: 14, color: '#FFFFFF' },
  created: { flexDirection: 'row', gap: 8, backgroundColor: '#E5F1EF', borderRadius: 10, padding: 12 },
  createdText: { flex: 1, fontFamily: FONTS.readable, fontSize: 13, color: '#1E2A38', lineHeight: 18 },
  center: { alignItems: 'center', marginTop: 60, gap: 12 },
  centerText: { fontFamily: FONTS.readable, fontSize: 15, color: '#6B6355' },
  retry: { backgroundColor: NUIT, borderRadius: 8, paddingHorizontal: 16, height: 36, justifyContent: 'center' },
  retryText: { fontFamily: FONTS.readableBold, color: '#FFFFFF' },
  switcher: {
    position: 'absolute', left: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFFFFF', borderRadius: 10, padding: 5, paddingLeft: 12, boxShadow: '0 6px 20px rgba(15,34,64,0.18)',
  } as any,
  switchLabel: { fontFamily: FONTS.readable, fontSize: 12, color: '#5B6472', marginRight: 4 },
  switchBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  switchOn: { backgroundColor: NUIT },
  switchText: { fontFamily: FONTS.readableBold, fontSize: 12, color: NUIT },
});
