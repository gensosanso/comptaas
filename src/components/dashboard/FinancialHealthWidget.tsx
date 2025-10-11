import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { computeGlobalHealth } from '@/lib/reports/aging';
import { getDocs, listCurrencies } from '@/lib/store/localData';
import { convert, DEMO_RATES } from '@/lib/currency/fx';

const FinancialHealthWidget: React.FC = () => {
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

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Synthèse Santé Financière</h3>
        <div className="flex items-end gap-2">
          <div>
            <label className="text-xs text-muted-foreground">Échéance de</label>
            <input type="date" className="border rounded-md p-1 text-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">à</label>
            <input type="date" className="border rounded-md p-1 text-sm" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Devise</label>
            <select className="border rounded-md p-1 text-sm" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="">Toutes</option>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Statut</label>
            <select className="border rounded-md p-1 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="open">Ouvert</option>
              <option value="partial">Partiel</option>
              <option value="paid">Réglé</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Devise pivot</label>
            <select className="border rounded-md p-1 text-sm" value={pivotCurrency} onChange={(e) => setPivotCurrency(e.target.value)}>
              {pivotOptions.map(pc => <option key={pc} value={pc}>{pc}</option>)}
            </select>
          </div>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
        <div className="border rounded-md p-3">
          <div className="text-sm text-muted-foreground">Créances (encours / en retard)</div>
          <div className="text-xl font-bold">{new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(health.receivables.totalOutstanding)} <span className="text-sm font-medium text-muted-foreground">/ {new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(health.receivables.overdueOutstanding)}</span></div>
          <div className="text-xs text-muted-foreground">% en retard: {(health.receivables.percentOverdue*100).toFixed(0)}% | Retard moyen: {health.receivables.weightedAvgDaysOverdue.toFixed(1)} j</div>
        </div>
        <div className="border rounded-md p-3">
          <div className="text-sm text-muted-foreground">Dettes (encours / en retard)</div>
          <div className="text-xl font-bold">{new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(health.payables.totalOutstanding)} <span className="text-sm font-medium text-muted-foreground">/ {new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(health.payables.overdueOutstanding)}</span></div>
          <div className="text-xs text-muted-foreground">% en retard: {(health.payables.percentOverdue*100).toFixed(0)}% | Retard moyen: {health.payables.weightedAvgDaysOverdue.toFixed(1)} j</div>
        </div>
        <div className="border rounded-md p-3">
          <div className="text-sm text-muted-foreground">Exposition nette</div>
          <div className="text-2xl font-extrabold">{new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(health.netExposure)}</div>
          <div className="text-xs text-muted-foreground">Créances - Dettes</div>
        </div>
      </div>

      <div className="mt-3 text-xs text-muted-foreground">
        Astuce: cliquez sur Rapports → Vieillissement pour le détail par tranches et par client/fournisseur.
      </div>
    </Card>
  );
};

export default FinancialHealthWidget;
