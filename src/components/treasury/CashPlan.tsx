import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getDocs, listCurrencies } from '@/lib/store/localData';
import { convert, DEMO_RATES } from '@/lib/currency/fx';
import { toCsv, downloadCsv } from '@/lib/export/csv';
import { printElementToPdf } from '@/lib/export/pdf';

interface BucketRow { period: string; cashIn: number; cashOut: number; net: number; closing: number; }

type Granularity = 'week' | 'month';

function formatPeriod(date: Date, granularity: Granularity) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  if (granularity === 'month') {
    return `${y}-${String(m + 1).padStart(2, '0')}`;
  }
  // week: ISO week number
  const tmp = new Date(date);
  const dayNum = (tmp.getDay() + 6) % 7; // Monday=0
  tmp.setDate(tmp.getDate() - dayNum + 3);
  const firstThursday = new Date(tmp.getFullYear(), 0, 4);
  const week = 1 + Math.round(((tmp.getTime() - firstThursday.getTime()) / 86400000 - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
  return `${tmp.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

const CashPlan: React.FC = () => {
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [currency, setCurrency] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [pivotCurrency, setPivotCurrency] = useState<string>('XAF');
  const [granularity, setGranularity] = useState<Granularity>('month');
  const [openingBalance, setOpeningBalance] = useState<number>(500000);

  const docs = useMemo(() => getDocs({ range: { from, to }, field: 'dueDate', currency: currency || undefined, status: (status || undefined) as any }), [from, to, currency, status]);
  const docsPivot = useMemo(() => docs.map(d => ({
    ...d,
    amount: convert(d.amount, (d as any).currency, pivotCurrency, DEMO_RATES),
    paidAmount: convert(d.paidAmount, (d as any).currency, pivotCurrency, DEMO_RATES),
    currency: pivotCurrency,
  })), [docs, pivotCurrency]);

  const buckets: BucketRow[] = useMemo(() => {
    const map = new Map<string, { in: number; out: number }>();
    for (const d of docsPivot) {
      const outstanding = Math.max(0, d.amount - d.paidAmount);
      if (outstanding <= 0) continue;
      const key = formatPeriod(new Date(d.dueDate), granularity);
      if (!map.has(key)) map.set(key, { in: 0, out: 0 });
      if (d.type === 'receivable') map.get(key)!.in += outstanding;
      else map.get(key)!.out += outstanding;
    }
    const entries = Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
    let running = openingBalance;
    const result: BucketRow[] = [];
    for (const [period, v] of entries) {
      const net = (v.in - v.out);
      running = Math.round((running + net + Number.EPSILON) * 100) / 100;
      result.push({ period, cashIn: round2(v.in), cashOut: round2(v.out), net: round2(net), closing: round2(running) });
    }
    return result;
  }, [docsPivot, openingBalance, granularity]);

  const currencies = listCurrencies();
  const pivotOptions = Object.keys(DEMO_RATES);
  const fmt = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(n);

  const exportCsv = () => {
    const csv = toCsv(buckets.map(b => ({ period: b.period, cashIn: b.cashIn, cashOut: b.cashOut, net: b.net, closing: b.closing })), ['period', 'cashIn', 'cashOut', 'net', 'closing']);
    downloadCsv('plan-tresorerie.csv', csv);
  };
  const exportPdf = () => printElementToPdf('cash-plan', 'Plan de trésorerie');

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Plan de trésorerie</h1>
      <p className="text-sm text-muted-foreground">Prévision des flux de trésorerie basée sur les échéances des créances et dettes, avec solde d'ouverture.</p>

      <Card className="p-4 space-y-4" id="cash-plan">
        <div className="grid grid-cols-1 md:grid-cols-8 gap-4 items-end">
          <div>
            <label className="text-sm font-medium">Échéance de</label>
            <input type="date" className="border rounded-md p-2 w-full" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">à</label>
            <input type="date" className="border rounded-md p-2 w-full" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Devise source</label>
            <select className="border rounded-md p-2 w-full" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="">Toutes</option>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Statut</label>
            <select className="border rounded-md p-2 w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="open">Ouvert</option>
              <option value="partial">Partiel</option>
              <option value="paid">Réglé</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Devise pivot</label>
            <select className="border rounded-md p-2 w-full" value={pivotCurrency} onChange={(e) => setPivotCurrency(e.target.value)}>
              {pivotOptions.map(pc => <option key={pc} value={pc}>{pc}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Granularité</label>
            <select className="border rounded-md p-2 w-full" value={granularity} onChange={(e) => setGranularity(e.target.value as Granularity)}>
              <option value="month">Mois</option>
              <option value="week">Semaine</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Solde d'ouverture</label>
            <input type="number" className="border rounded-md p-2 w-full" value={openingBalance} onChange={(e) => setOpeningBalance(Number(e.target.value))} />
          </div>
          <div className="flex gap-2">
            <button className="border rounded-md px-3 py-2" onClick={exportCsv}>Export CSV</button>
            <button className="border rounded-md px-3 py-2" onClick={exportPdf}>Export PDF</button>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-5 text-xs font-medium text-muted-foreground">
          <div>Période</div>
          <div className="text-right">Encaissements</div>
          <div className="text-right">Décaissements</div>
          <div className="text-right">Net</div>
          <div className="text-right">Solde fin</div>
        </div>
        {buckets.map(b => (
          <div key={b.period} className="grid grid-cols-5 text-sm py-1 border-b last:border-b-0">
            <div>{b.period}</div>
            <div className="text-right">{fmt(b.cashIn)}</div>
            <div className="text-right">{fmt(b.cashOut)}</div>
            <div className="text-right">{fmt(b.net)}</div>
            <div className="text-right">{fmt(b.closing)}</div>
          </div>
        ))}
        {buckets.length === 0 && <p className="text-sm text-muted-foreground">Aucune échéance sur la période sélectionnée.</p>}
      </Card>
    </div>
  );
};

function round2(n: number) { return Math.round((n + Number.EPSILON) * 100) / 100; }

export default CashPlan;
