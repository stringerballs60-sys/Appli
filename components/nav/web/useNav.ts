import { useMemo } from 'react';
import { usePathname, useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { supabase } from '@/services/supabase';
import { useTodayActivity, usePendingCheckInTime } from '@/hooks/useReservations';
import { useLowStockAlerts } from '@/hooks/useInventory';
import { useTasksCountToday } from '@/hooks/useTasks';
import { usePendingMemos } from '@/hooks/useMemos';
import { Alert } from '@/utils/alert';
import { ACTIONS, BadgeKey, FOOTER, NavLeaf, Role, SECTIONS, TAB_PATHS, allowed, findActive } from './model';

export function useNav() {
  const router = useRouter();
  const pathname = usePathname();
  const membership = useAuthStore((s) => s.membership);
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const reset = useAuthStore((s) => s.reset);
  const role: Role = membership ? membership.role : 'manager';

  const { data: activity } = useTodayActivity();
  const { data: calls } = usePendingCheckInTime(3);
  const { data: lowStock } = useLowStockAlerts();
  const { data: tasks } = useTasksCountToday();
  const { data: memos } = usePendingMemos();

  const counts: Record<BadgeKey, number> = {
    today: (activity?.checkIns.length ?? 0) + (activity?.checkOuts.length ?? 0),
    calls: calls?.length ?? 0,
    lowStock: role === 'manager' ? lowStock?.length ?? 0 : 0,
    tasks: tasks?.pending ?? 0,
    memos: memos?.length ?? 0,
  };

  const sections = useMemo(
    () => SECTIONS.map((s) => ({ ...s, leaves: s.leaves.filter((l) => allowed(l, role)) })).filter((s) => s.leaves.length > 0),
    [role]
  );
  const footer = useMemo(() => FOOTER.filter((l) => allowed(l, role)), [role]);
  const actions = useMemo(() => ACTIONS.filter((l) => allowed(l, role)), [role]);
  const allLeaves = useMemo(() => [...sections.flatMap((s) => s.leaves), ...footer], [sections, footer]);

  const activeLeaf = findActive(pathname, allLeaves);
  const activeSection = sections.find((s) => s.leaves.some((l) => l.key === activeLeaf?.key));

  const go = (href: string) => {
    if (TAB_PATHS.includes(href) && TAB_PATHS.includes(pathname)) router.navigate(href as any);
    else router.dismissTo(href as any);
  };

  const countOf = (leaf: NavLeaf) => (leaf.badge ? counts[leaf.badge] : 0);
  const sectionCount = (leaves: NavLeaf[]) => leaves.reduce((n, l) => n + countOf(l), 0);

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

  const name = profile?.full_name || user?.email?.split('@')[0] || 'Moi';
  const roleLabel = role === 'manager' ? 'Gérant' : role === 'cleaner' ? 'Aide ménagère' : 'Comptable';

  return { sections, footer, actions, allLeaves, activeLeaf, activeSection, counts, countOf, sectionCount, go, signOut, name, roleLabel, role };
}

export type Nav = ReturnType<typeof useNav>;
