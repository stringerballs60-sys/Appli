import { SECTIONS, Role, allowed } from '@/components/nav/web/model';
import { TeamMember } from '@/types';

export type RolesView = 'badges' | 'matrix' | 'tree';
export const ROLES_VIEWS: { key: RolesView; label: string }[] = [
  { key: 'badges', label: 'A · Badges' },
  { key: 'matrix', label: 'B · Tableau des accès' },
  { key: 'tree', label: 'C · Organigramme' },
];

export type MemberRole = TeamMember['role'];

export const ROLE_INFO: Record<Role, { label: string; plural: string; icon: string; color: string; tint: string; summary: string }> = {
  manager: { label: 'Gérant', plural: 'Gérant', icon: 'crown-outline', color: '#0F2240', tint: '#E8CF7A', summary: 'Voit et modifie tout.' },
  cleaner: { label: 'Aide ménagère', plural: 'Aides ménagères', icon: 'broom', color: '#6B4FA3', tint: '#E9E2F4', summary: 'Voit les journées, le planning ménage et les tâches. Consulte le calendrier et les réservations sans les modifier.' },
  comptable: { label: 'Comptable', plural: 'Comptables', icon: 'calculator-variant-outline', color: '#1E7A78', tint: '#DCEEEC', summary: 'Consulte le calendrier et les réservations sans les modifier.' },
};

const READ_ONLY = new Set(['calendar', 'reservations']);

export interface PageRight { key: string; label: string; icon: string }

export const PAGES: PageRight[] = SECTIONS.flatMap((s) => s.leaves).map((l) => ({ key: l.key, label: l.label, icon: l.icon }));

export type Access = 'full' | 'read' | 'none';

export function accessOf(role: Role, pageKey: string): Access {
  const leaf = SECTIONS.flatMap((s) => s.leaves).find((l) => l.key === pageKey);
  if (!leaf || !allowed(leaf, role)) return 'none';
  if (role !== 'manager' && READ_ONLY.has(pageKey)) return 'read';
  return 'full';
}

export const pagesFor = (role: Role) => PAGES.filter((p) => accessOf(role, p.key) !== 'none');

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

export interface RolesViewProps {
  ownerName: string;
  members: TeamMember[];
  onInvite: (role: MemberRole) => void;
  onRemove: (m: TeamMember) => void;
}
