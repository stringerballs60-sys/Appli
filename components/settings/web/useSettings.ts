import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import { getCleaningPrefs, saveCleaningPrefs } from '@/services/cleaningPrefs';
import { getCurrentSeason, getSeason, SEASON_YEARS } from '@/constants/season';
import { ICAL_PAUSED } from '@/constants/ical';
import { Alert } from '@/utils/alert';

export type SettingsView = 'dymo' | 'card' | 'panes';
export const SETTINGS_VIEWS: { key: SettingsView; label: string }[] = [
  { key: 'dymo', label: 'A · Étiqueteuse' },
  { key: 'card', label: 'B · Carte de visite' },
  { key: 'panes', label: 'C · Volets' },
];

export const APP_VERSION = '1.0.0';
export const MAX_MIN = 1;
export const MAX_MAX = 6;

const dm = (iso: string) => format(parseISO(iso), 'd MMMM yyyy', { locale: fr });

export const SHORTCUTS = [
  { key: 'tariffs', label: 'Tarifs des logements', hint: 'Ménage, lits, commission : dans chaque fiche logement', href: '/properties', icon: 'tag-outline' },
  { key: 'marks', label: 'Dates marquées', hint: 'Festival, jours fériés, ponts : bouton du calendrier', href: '/calendar', icon: 'calendar-star' },
  { key: 'team', label: 'Équipe et accès', hint: 'Aides ménagères et comptables', href: '/roles', icon: 'account-group-outline' },
  { key: 'export', label: 'Export comptable', hint: 'Fichier pour le comptable, dans Comptabilité', href: '/accounting', icon: 'file-delimited-outline' },
];

export function useSettings() {
  const router = useRouter();
  const { user, profile, setProfile, reset } = useAuthStore();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState('');
  const [maxPerDay, setMaxPerDayState] = useState(2);
  const [maxMsg, setMaxMsg] = useState('');
  const [linkMsg, setLinkMsg] = useState('');
  const [sendingLink, setSendingLink] = useState(false);

  useEffect(() => { getCleaningPrefs().then((p) => setMaxPerDayState(p.maxPerDay)); }, []);
  useEffect(() => { setName(profile?.full_name ?? ''); }, [profile?.full_name]);

  const nameChanged = name.trim() !== (profile?.full_name ?? '') && name.trim().length > 0;

  const saveName = async () => {
    if (!user || !nameChanged) return;
    setSavingName(true);
    const { error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id);
    setSavingName(false);
    if (error) setNameMsg(`Erreur : ${error.message}`);
    else {
      setProfile({ ...profile!, full_name: name.trim() });
      setNameMsg('Nom enregistré.');
    }
  };

  const setMaxPerDay = (v: number) => {
    const next = Math.max(MAX_MIN, Math.min(MAX_MAX, v));
    setMaxPerDayState(next);
    saveCleaningPrefs({ maxPerDay: next }).then(() => setMaxMsg('Enregistré.'));
  };

  const sendPasswordLink = async () => {
    if (!user?.email) return;
    setSendingLink(true);
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
    });
    setSendingLink(false);
    setLinkMsg(error ? `Erreur : ${error.message}` : `Lien envoyé à ${user.email}. Ouvre-le pour choisir un nouveau mot de passe.`);
  };

  const signOut = () =>
    Alert.alert('Se déconnecter ?', undefined, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          try { await supabase.auth.signOut(); } catch (_) {}
          reset();
          router.replace('/(auth)/login');
        },
      },
    ]);

  const current = getCurrentSeason();
  const seasons = SEASON_YEARS.map((y) => {
    const s = getSeason(y);
    return { year: y, label: `${dm(s.start)} → ${dm(s.end)}`, current: y === current.year };
  });

  return {
    email: user?.email ?? '',
    displayName: profile?.full_name || user?.email?.split('@')[0] || 'Moi',
    name, setName, nameChanged, saveName, savingName, nameMsg,
    maxPerDay, setMaxPerDay, maxMsg,
    sendPasswordLink, sendingLink, linkMsg,
    seasons, currentYear: current.year,
    icalPaused: ICAL_PAUSED,
    go: (href: string) => router.push(href as any),
    signOut,
  };
}

export type Settings = ReturnType<typeof useSettings>;
