export type DocType = 'receivable' | 'payable';

export interface AgingDoc {
  id: string;
  type: DocType; // receivable (client) or payable (supplier)
  partyName: string; // client or supplier name
  issueDate: string; // ISO date
  dueDate: string; // ISO date
  currency: string; // e.g., XAF
  amount: number; // total document amount (TTC)
  paidAmount: number; // total already paid
}

export interface AgingBucketTotals {
  current: number; // not due (<=0 days overdue)
  d1_30: number;
  d31_60: number;
  d61_90: number;
  d91p: number; // >90
  total: number; // sum of all outstanding
}

export interface PartyAgingRow extends AgingBucketTotals {
  partyName: string;
}

export function calcOutstanding(doc: AgingDoc): number {
  return Math.max(0, Math.round((doc.amount - doc.paidAmount) * 100) / 100);
}

export function daysOverdue(dueDateIso: string, today: Date = new Date()): number {
  const due = new Date(dueDateIso);
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((today.getTime() - due.getTime()) / msPerDay);
  return diff; // negative means not yet due
}

export function bucketize(amount: number, overdueDays: number, acc: AgingBucketTotals): void {
  if (amount <= 0) return;
  if (overdueDays <= 0) acc.current += amount;
  else if (overdueDays <= 30) acc.d1_30 += amount;
  else if (overdueDays <= 60) acc.d31_60 += amount;
  else if (overdueDays <= 90) acc.d61_90 += amount;
  else acc.d91p += amount;
}

export function emptyBucket(): AgingBucketTotals {
  return { current: 0, d1_30: 0, d31_60: 0, d61_90: 0, d91p: 0, total: 0 };
}

export function totalize(bucket: AgingBucketTotals): AgingBucketTotals {
  const total = bucket.current + bucket.d1_30 + bucket.d31_60 + bucket.d61_90 + bucket.d91p;
  return { ...bucket, total };
}

export function computeAging(docs: AgingDoc[], type: DocType, today: Date = new Date()): AgingBucketTotals {
  const bucket = emptyBucket();
  for (const d of docs) {
    if (d.type !== type) continue;
    const outstanding = calcOutstanding(d);
    if (outstanding <= 0) continue;
    const od = daysOverdue(d.dueDate, today);
    bucketize(outstanding, od, bucket);
  }
  return totalize(bucket);
}

export function computePartyAging(docs: AgingDoc[], type: DocType, today: Date = new Date()): PartyAgingRow[] {
  const map = new Map<string, AgingBucketTotals>();
  for (const d of docs) {
    if (d.type !== type) continue;
    const outstanding = calcOutstanding(d);
    if (outstanding <= 0) continue;
    const od = daysOverdue(d.dueDate, today);
    const key = d.partyName;
    if (!map.has(key)) map.set(key, emptyBucket());
    bucketize(outstanding, od, map.get(key)!);
  }
  const rows: PartyAgingRow[] = [];
  for (const [partyName, bucket] of map.entries()) {
    rows.push({ partyName, ...totalize(bucket) });
  }
  rows.sort((a, b) => b.total - a.total);
  return rows;
}

export interface TypeSummaryMetrics {
  totalOutstanding: number;       // sum of outstanding
  overdueOutstanding: number;     // sum where daysOverdue > 0
  percentOverdue: number;         // overdueOutstanding / totalOutstanding (0..1)
  weightedAvgDaysOverdue: number; // average days overdue weighted by outstanding (only overdue)
  openDocuments: number;          // count of docs with outstanding > 0
}

export function computeTypeSummary(docs: AgingDoc[], type: DocType, today: Date = new Date()): TypeSummaryMetrics {
  let totalOutstanding = 0;
  let overdueOutstanding = 0;
  let weightedDaysSum = 0;
  let openDocuments = 0;

  for (const d of docs) {
    if (d.type !== type) continue;
    const outstanding = calcOutstanding(d);
    if (outstanding <= 0) continue;
    openDocuments += 1;
    totalOutstanding += outstanding;
    const od = daysOverdue(d.dueDate, today);
    if (od > 0) {
      overdueOutstanding += outstanding;
      weightedDaysSum += outstanding * od;
    }
  }

  const percentOverdue = totalOutstanding > 0 ? overdueOutstanding / totalOutstanding : 0;
  const weightedAvgDaysOverdue = overdueOutstanding > 0 ? weightedDaysSum / overdueOutstanding : 0;

  // round to 2 decimals for stability
  const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
  return {
    totalOutstanding: round2(totalOutstanding),
    overdueOutstanding: round2(overdueOutstanding),
    percentOverdue: round2(percentOverdue),
    weightedAvgDaysOverdue: round2(weightedAvgDaysOverdue),
    openDocuments,
  };
}

export interface GlobalHealthSummary {
  receivables: TypeSummaryMetrics;
  payables: TypeSummaryMetrics;
  netExposure: number; // receivables.totalOutstanding - payables.totalOutstanding
}

export function computeGlobalHealth(docs: AgingDoc[], today: Date = new Date()): GlobalHealthSummary {
  const receivables = computeTypeSummary(docs, 'receivable', today);
  const payables = computeTypeSummary(docs, 'payable', today);
  const netExposure = Math.round(((receivables.totalOutstanding - payables.totalOutstanding) + Number.EPSILON) * 100) / 100;
  return { receivables, payables, netExposure };
}
