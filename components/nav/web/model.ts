export type Role = 'manager' | 'cleaner' | 'comptable';
export type BadgeKey = 'today' | 'calls' | 'lowStock' | 'tasks' | 'memos';
export type NavViewKey = 'plaques' | 'binder' | 'night';

export const NAV_VIEWS: { key: NavViewKey; label: string }[] = [
  { key: 'plaques', label: 'A · Plaques' },
  { key: 'binder', label: 'B · Intercalaires' },
  { key: 'night', label: 'C · Veilleuse' },
];

export interface NavLeaf {
  key: string;
  label: string;
  hint: string;
  href: string;
  icon: string;
  badge?: BadgeKey;
  roles?: Role[];
}

export interface NavSection {
  key: string;
  label: string;
  corse: string;
  icon: string;
  leaves: NavLeaf[];
}

export const BADGE_LABELS: Record<BadgeKey, (n: number) => string> = {
  today: (n) => `${n} mouvement${n > 1 ? 's' : ''} aujourd'hui`,
  calls: (n) => `${n} heure${n > 1 ? 's' : ''} d'arrivée à confirmer`,
  lowStock: (n) => `${n} stock${n > 1 ? 's' : ''} bas`,
  tasks: (n) => `${n} tâche${n > 1 ? 's' : ''} à faire aujourd'hui`,
  memos: (n) => `${n} note${n > 1 ? 's' : ''} en attente`,
};

export const URGENT_BADGES: BadgeKey[] = ['tasks', 'lowStock'];

export const SECTIONS: NavSection[] = [
  {
    key: 'today', label: "Aujourd'hui", corse: 'Oghje', icon: 'white-balance-sunny',
    leaves: [{ key: 'today', label: "Aujourd'hui", hint: 'Départs, ménages, arrivées', href: '/', icon: 'white-balance-sunny', badge: 'today' }],
  },
  {
    key: 'stays', label: 'Séjours', corse: 'Sughjorni', icon: 'calendar-range',
    leaves: [
      { key: 'calendar', label: 'Calendrier', hint: 'Logements jour par jour', href: '/calendar', icon: 'calendar-range' },
      { key: 'reservations', label: 'Réservations', hint: 'Séjours, blocages, gains', href: '/reservations', icon: 'ticket-outline', badge: 'calls' },
    ],
  },
  {
    key: 'homes', label: 'Logements', corse: 'Alloghji', icon: 'home-outline',
    leaves: [
      { key: 'properties', label: 'Tableau des clés', hint: 'Libre, occupé, bloqué', href: '/properties', icon: 'key-variant', roles: ['manager'] },
      { key: 'inventory', label: 'Inventaire', hint: 'Linge, équipements, consommables', href: '/inventory', icon: 'package-variant', badge: 'lowStock', roles: ['manager'] },
    ],
  },
  {
    key: 'cleaning', label: 'Ménage', corse: 'Pulizia', icon: 'broom',
    leaves: [
      { key: 'planning', label: 'Planning ménage', hint: 'Créneaux par logement', href: '/cleaning', icon: 'broom', roles: ['manager', 'cleaner'] },
      { key: 'tasks', label: 'Tâches', hint: 'Ménage, entretien, réappro.', href: '/tasks', icon: 'checkbox-marked-circle-outline', badge: 'tasks', roles: ['manager', 'cleaner'] },
    ],
  },
  {
    key: 'money', label: 'Compta', corse: 'Cuntabilità', icon: 'cash-multiple',
    leaves: [{ key: 'accounting', label: 'Comptabilité', hint: 'Revenus et tarifs', href: '/accounting', icon: 'chart-bar', roles: ['manager'] }],
  },
  {
    key: 'memo', label: 'Mémo', corse: 'Note', icon: 'note-text-outline',
    leaves: [{ key: 'memo', label: 'Mémo', hint: 'Notes et rappels', href: '/memo', icon: 'note-text-outline', badge: 'memos' }],
  },
];

export const FOOTER: NavLeaf[] = [
  { key: 'roles', label: 'Équipe', hint: "Accès de l'équipe", href: '/roles', icon: 'account-group-outline', roles: ['manager'] },
  { key: 'settings', label: 'Réglages', hint: 'Profil et préférences', href: '/settings', icon: 'cog-outline' },
];

export const ACTIONS: NavLeaf[] = [
  { key: 'new-resa', label: 'Nouvelle réservation', hint: 'Action', href: '/reservations/new', icon: 'plus', roles: ['manager'] },
  { key: 'new-block', label: 'Bloquer des dates', hint: 'Action', href: '/reservations/block', icon: 'lock-outline', roles: ['manager'] },
  { key: 'new-task', label: 'Nouvelle tâche', hint: 'Action', href: '/tasks/new', icon: 'checkbox-marked-circle-plus-outline', roles: ['manager', 'cleaner'] },
  { key: 'new-property', label: 'Nouveau logement', hint: 'Action', href: '/properties/new', icon: 'home-plus-outline', roles: ['manager'] },
];

export const TAB_PATHS = ['/', '/calendar', '/reservations', '/properties', '/menu'];

export const allowed = (leaf: NavLeaf, role: Role) => !leaf.roles || leaf.roles.includes(role);

export function findActive(pathname: string, leaves: NavLeaf[]): NavLeaf | undefined {
  let best: NavLeaf | undefined;
  for (const l of leaves) {
    const hit = l.href === '/' ? pathname === '/' : pathname === l.href || pathname.startsWith(l.href + '/');
    if (hit && (!best || l.href.length > best.href.length)) best = l;
  }
  return best;
}

export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
