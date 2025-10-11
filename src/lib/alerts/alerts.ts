import { getDocs, LocalDoc } from '@/lib/store/localData';
import { daysOverdue } from '@/lib/reports/aging';

export interface AlertItem {
  id: string;
  type: 'receivable' | 'payable';
  partyName: string;
  docId: string;
  dueDate: string;
  overdueDays: number; // >0 overdue, <=0 not yet due
  outstanding: number;
  severity: 'info' | 'warning' | 'danger';
}

export interface AlertRules {
  soonDueDays?: number; // default 7
  minOutstanding?: number; // default 1
}

export interface AlertsQuery {
  from?: string;
  to?: string;
  status?: 'open' | 'partial' | 'paid' | undefined;
}

export function computeAlerts(q: AlertsQuery = {}, rules: AlertRules = {}): AlertItem[] {
  const soonDueDays = rules.soonDueDays ?? 7;
  const minOutstanding = rules.minOutstanding ?? 1;
  const docs = getDocs({ range: { from: q.from, to: q.to }, field: 'dueDate', status: q.status });
  const today = new Date();
  const items: AlertItem[] = [];
  for (const d of docs) {
    const outstanding = Math.max(0, d.amount - d.paidAmount);
    if (outstanding < minOutstanding) continue;
    const od = daysOverdue(d.dueDate, today);
    let severity: AlertItem['severity'] | null = null;
    if (od > 0) {
      severity = od >= 30 ? 'danger' : 'warning';
    } else if (od <= 0 && Math.abs(od) <= soonDueDays) {
      severity = 'info';
    }
    if (severity) {
      items.push({
        id: `${d.id}`,
        type: d.type,
        partyName: d.partyName,
        docId: d.id,
        dueDate: d.dueDate,
        overdueDays: od,
        outstanding,
        severity,
      });
    }
  }
  // Sort: danger first, then warning, then info; within, largest outstanding
  const order: Record<AlertItem['severity'], number> = { danger: 0, warning: 1, info: 2 };
  items.sort((a, b) => order[a.severity] - order[b.severity] || b.outstanding - a.outstanding);
  return items;
}
