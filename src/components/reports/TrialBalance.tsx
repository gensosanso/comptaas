import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getDocs, listCurrencies } from '@/lib/store/localData';
import { computeGlobalHealth } from '@/lib/reports/aging';
import { convert, DEMO_RATES } from '@/lib/currency/fx';

const TrialBalance: React.FC = () => {
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [currency, setCurrency] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [pivotCurrency, setPivotCurrency] = useState<string>('XAF');

  const docs = useMemo(() => getDocs({ range: { from, to }, field: 'dueDate', currency: currency || undefined, status: (status || undefined) as any }), [from, to, currency, status]);
  const docsPivot = useMemo(() => docs.map(d => ({
    ...d,
    amount: convert(d.amount, (d as any).currency, pivotCurrency, DEMO_RATES),
    paidAmount: convert(d.paidAmount, (d as any).currency, pivotCurrency, DEMO_RATES),
    currency: pivotCurrency,
  })), [docs, pivotCurrency]);
  const health = useMemo(() => computeGlobalHealth(docsPivot as any, new Date()), [docsPivot]);

  const currencies = listCurrencies();
  const pivotOptions = Object.keys(DEMO_RATES);

  const fmt = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(n);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Balance des comptes – Volumes dettes & créances</h1>
      <p className="text-sm text-muted-foreground">Synthèse des volumes des créances et dettes sur la période sélectionnée. Les montants ci-dessous sont normalisés en devise pivot.</p>

      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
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
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-md p-4">
            <div className="text-sm text-muted-foreground">Volumes des créances</div>
            <div className="text-xl font-bold">{fmt(health.receivables.totalOutstanding)}</div>
            <div className="text-xs text-muted-foreground">En retard: {fmt(health.receivables.overdueOutstanding)} ({(health.receivables.percentOverdue * 100).toFixed(0)}%)</div>
          </div>
          <div className="border rounded-md p-4">
            <div className="text-sm text-muted-foreground">Volumes des dettes</div>
            <div className="text-xl font-bold">{fmt(health.payables.totalOutstanding)}</div>
            <div className="text-xs text-muted-foreground">En retard: {fmt(health.payables.overdueOutstanding)} ({(health.payables.percentOverdue * 100).toFixed(0)}%)</div>
          </div>
          <div className="border rounded-md p-4">
            <div className="text-sm text-muted-foreground">Exposition nette</div>
            <div className="text-2xl font-extrabold">{fmt(health.netExposure)}</div>
            <div className="text-xs text-muted-foreground">Créances - Dettes</div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground mt-2">Pour une balance détaillée par compte, branchement requis avec vos écritures et soldes (classes 3-7 SYSCOHADA). Cette vue synthétise les volumes clients/fournisseurs.</div>
      </Card>
    </div>
  );
};

export default TrialBalance;
