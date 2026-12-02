import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Payer, Property, Reservation, ReservationSource } from '@/types';
import { channelOf, CHANNEL_LABELS } from '@/constants/channels';
import { bedsFor, cleaningFor, commissionApplies, splitByPayer, MONTHS_SHORT } from '@/constants/tariffs';
import { getSeason } from '@/constants/season';

export type ComptaView = 'ledger' | 'envelopes' | 'season';
export const COMPTA_VIEWS: { key: ComptaView; label: string }[] = [
  { key: 'ledger', label: 'A · Livre de recettes' },
  { key: 'envelopes', label: 'B · Enveloppes' },
  { key: 'season', label: 'C · Relevé de saison' },
];

export const PAYER_COLORS: Record<Payer, string> = { platform: '#B4453A', owner: '#1E7A78', onsite: '#9A6B12' };
export const PAYER_NAMES: Record<Payer, string> = { platform: 'Via plateformes', owner: 'Directs', onsite: 'Sur place' };
export const PAYER_HINTS: Record<Payer, string> = {
  platform: 'Versé par Airbnb, Booking, Abritel',
  owner: 'Versé par les propriétaires ou en direct',
  onsite: 'Payé par les voyageurs, sur place',
};

export type Amount = { value: number; estimated: boolean } | null;

export interface LedgerLine {
  r: Reservation;
  property?: Property;
  channel: ReservationSource;
  month: string;
  cleaning: Amount;
  beds: Amount;
  commission: number | null;
  commissionNeeded: boolean;
  split: Record<Payer, number>;
  total: number;
  estimated: boolean;
  complete: boolean;
}

export interface PropertyRow {
  property?: Property;
  name: string;
  stays: number;
  nights: number;
  total: number;
  split: Record<Payer, number>;
  missing: number;
}

export interface MonthRow {
  key: string;
  label: string;
  short: string;
  total: number;
  split: Record<Payer, number>;
  stays: number;
}

export interface Ledger {
  lines: LedgerLine[];
  total: number;
  split: Record<Payer, number>;
  cleaning: number;
  beds: number;
  commission: number;
  estimatedTotal: number;
  estimatedCount: number;
  missingCommission: LedgerLine[];
  fillable: LedgerLine[];
  nights: number;
  byChannel: { channel: ReservationSource; total: number; stays: number }[];
  byProperty: PropertyRow[];
  byMonth: MonthRow[];
}

const n = (v: unknown) => (v == null || v === '' ? null : Number(v));
const zero = (): Record<Payer, number> => ({ platform: 0, owner: 0, onsite: 0 });

export const monthLabel = (key: string) => {
  const t = format(parseISO(`${key}-01`), 'MMMM', { locale: fr });
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function buildLine(r: Reservation, property: Property | undefined, withEstimates: boolean): LedgerLine {
  const channel = channelOf(r);
  const savedCleaning = n(r.cleaning_amount);
  const savedBeds = n(r.beds_amount);
  const tariffCleaning = cleaningFor(property, r.check_out);
  const tariffBeds = bedsFor(property, r).total;

  const cleaning: Amount = savedCleaning != null
    ? { value: savedCleaning, estimated: false }
    : tariffCleaning != null && withEstimates ? { value: tariffCleaning, estimated: true } : null;
  const beds: Amount = savedBeds != null
    ? { value: savedBeds, estimated: false }
    : tariffBeds != null && tariffBeds > 0 && withEstimates ? { value: tariffBeds, estimated: true } : null;
  const commission = n(r.commission_amount);
  const commissionNeeded = commission == null && commissionApplies(property, channel);

  const split = splitByPayer(
    { cleaning_amount: cleaning?.value ?? null, beds_amount: beds?.value ?? null, commission_amount: commission },
    property,
    channel
  );
  const total = (cleaning?.value ?? 0) + (beds?.value ?? 0) + (commission ?? 0);
  const estimated = !!cleaning?.estimated || !!beds?.estimated;
  return {
    r, property, channel, month: r.check_in.slice(0, 7), cleaning, beds, commission, commissionNeeded,
    split, total, estimated, complete: !estimated && !commissionNeeded,
  };
}

export function seasonYears(reservations: Reservation[]): number[] {
  return Array.from(new Set(reservations.map((r) => Number(r.check_in.slice(0, 4))))).sort((a, b) => a - b);
}

export function buildLedger(
  reservations: Reservation[],
  propertiesById: Map<string, Property>,
  year: number,
  opts: { month?: string | null; propertyId?: string | null; withEstimates: boolean }
): Ledger {
  const stays = reservations.filter((r) => r.kind !== 'block' && r.status !== 'cancelled' && Number(r.check_in.slice(0, 4)) === year);
  const all = stays
    .filter((r) => !opts.propertyId || r.property_id === opts.propertyId)
    .map((r) => buildLine(r, propertiesById.get(r.property_id) ?? r.property, opts.withEstimates))
    .sort((a, b) => a.r.check_in.localeCompare(b.r.check_in));
  const lines = opts.month ? all.filter((l) => l.month === opts.month) : all;

  const split = zero();
  let cleaning = 0, beds = 0, commission = 0, estimatedTotal = 0, nights = 0;
  const channels = new Map<ReservationSource, { total: number; stays: number }>();
  const props = new Map<string, PropertyRow>();
  lines.forEach((l) => {
    (Object.keys(split) as Payer[]).forEach((k) => { split[k] += l.split[k]; });
    cleaning += l.cleaning?.value ?? 0;
    beds += l.beds?.value ?? 0;
    commission += l.commission ?? 0;
    estimatedTotal += (l.cleaning?.estimated ? l.cleaning.value : 0) + (l.beds?.estimated ? l.beds.value : 0);
    nights += l.r.nb_nights ?? 0;
    const c = channels.get(l.channel) ?? { total: 0, stays: 0 };
    c.total += l.split.platform;
    c.stays += 1;
    channels.set(l.channel, c);
    const key = l.r.property_id;
    const row = props.get(key) ?? { property: l.property, name: l.property?.name ?? '—', stays: 0, nights: 0, total: 0, split: zero(), missing: 0 };
    row.stays += 1;
    row.nights += l.r.nb_nights ?? 0;
    row.total += l.total;
    (Object.keys(split) as Payer[]).forEach((k) => { row.split[k] += l.split[k]; });
    if (l.commissionNeeded) row.missing += 1;
    props.set(key, row);
  });

  const season = getSeason(year);
  const monthKeys = new Set<string>();
  for (let m = Number(season.start.slice(5, 7)); m <= Number(season.end.slice(5, 7)); m++) monthKeys.add(`${year}-${String(m).padStart(2, '0')}`);
  all.forEach((l) => monthKeys.add(l.month));
  const byMonth: MonthRow[] = Array.from(monthKeys).sort().map((key) => {
    const rows = all.filter((l) => l.month === key);
    const s = zero();
    rows.forEach((l) => (Object.keys(s) as Payer[]).forEach((k) => { s[k] += l.split[k]; }));
    const label = monthLabel(key);
    const sh = MONTHS_SHORT[Number(key.slice(5, 7)) - 1];
    return { key, label, short: sh.charAt(0).toUpperCase() + sh.slice(1), total: s.platform + s.owner + s.onsite, split: s, stays: rows.length };
  });

  return {
    lines,
    total: split.platform + split.owner + split.onsite,
    split,
    cleaning,
    beds,
    commission,
    estimatedTotal,
    estimatedCount: lines.filter((l) => l.estimated).length,
    missingCommission: lines.filter((l) => l.commissionNeeded),
    fillable: lines.filter((l) => l.r.cleaning_amount == null || (l.r.beds_amount == null && (bedsFor(l.property, l.r).total ?? 0) > 0)),
    nights,
    byChannel: Array.from(channels.entries()).map(([channel, v]) => ({ channel, ...v })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total),
    byProperty: Array.from(props.values()).sort((a, b) => b.total - a.total),
    byMonth,
  };
}

/** Montants à enregistrer d'après les tarifs pour les résas qui n'en ont pas encore. */
export function tariffFill(lines: LedgerLine[]) {
  return lines
    .map((l) => {
      const row: { id: string; cleaning_amount?: number; beds_amount?: number } = { id: l.r.id };
      if (l.r.cleaning_amount == null) {
        const c = cleaningFor(l.property, l.r.check_out);
        if (c != null) row.cleaning_amount = c;
      }
      if (l.r.beds_amount == null) {
        const b = bedsFor(l.property, l.r).total;
        if (b != null && b > 0) row.beds_amount = b;
      }
      return row;
    })
    .filter((row) => row.cleaning_amount != null || row.beds_amount != null);
}

const csvCell = (v: string | number | null | undefined) => {
  if (v == null) return '';
  const s = typeof v === 'number' ? v.toFixed(2).replace('.', ',') : v;
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function ledgerCsv(lines: LedgerLine[]): string {
  const head = ['Arrivée', 'Départ', 'Logement', 'Site', 'Voyageur', 'Provenance', 'Nuits', 'Ménage', 'Lits', 'Commission', 'Total', 'Via plateformes', 'Directs', 'Sur place', 'Montants estimés'];
  const rows = lines.map((l) => [
    l.r.check_in, l.r.check_out, l.property?.name ?? '', l.property?.group_name ?? '', l.r.guest_name, CHANNEL_LABELS[l.channel], l.r.nb_nights,
    l.cleaning?.value ?? null, l.beds?.value ?? null, l.commission, l.total, l.split.platform, l.split.owner, l.split.onsite, l.estimated ? 'oui' : 'non',
  ].map(csvCell).join(';'));
  return '﻿' + [head.join(';'), ...rows].join('\r\n');
}

export function downloadText(filename: string, text: string) {
  if (typeof document === 'undefined') return;
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const euros = (v: number) =>
  `${Math.round(v).toLocaleString('fr-FR').replace(/ /g, ' ')} €`;

export interface ComptaViewProps {
  ledger: Ledger;
  year: number;
  month: string | null;
  onMonth: (m: string | null) => void;
  onOpen: (r: Reservation) => void;
  propertyId: string | null;
  onProperty: (id: string | null) => void;
}
