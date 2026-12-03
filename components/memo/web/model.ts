import { formatDistanceToNowStrict, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Memo, MemoPriority } from '@/types';

export const PRIORITIES: MemoPriority[] = ['urgent', 'normal', 'info'];
export const PRIORITY_LABELS: Record<MemoPriority, string> = { urgent: 'Urgent', normal: 'À faire', info: 'Pour info' };
export const PRIORITY_ACCENT: Record<MemoPriority, string> = { urgent: '#C0392B', normal: '#0F2240', info: '#3E6E9C' };

export const ago = (iso: string) => `il y a ${formatDistanceToNowStrict(parseISO(iso), { locale: fr })}`;

export const byPriority = (memos: Memo[]) =>
  PRIORITIES.map((p) => ({ priority: p, items: memos.filter((m) => m.priority === p) }));

export interface MemoViewProps {
  pending: Memo[];
  done: Memo[];
  onDone: (m: Memo) => void;
  onUndo: (m: Memo) => void;
  onDelete: (m: Memo) => void;
}
