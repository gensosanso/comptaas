import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { computeAging, type DocType, type AgingBucketTotals, computeGlobalHealth } from '@/lib/reports/aging';
import { getDocs, listCurrencies, listParties } from '@/lib/store/localData';
import { toCsv, downloadCsv } from '@/lib/export/csv';
import { printElementToPdf } from '@/lib/export/pdf';
import { convert, DEMO_RATES } from '@/lib/currency/fx';

const formatCurrency = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);

const AgingReport: React.FC = () => {
  const [docType, setDocType] = useState<DocType>('receivable');
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [currency, setCurrency] = useState<string>('');
  const [partyId, setPartyId] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [pivotCurrency, setPivotCurrency] = useState<string>('XAF');

  const docs = useMemo(() => getDocs({ type: docType, range: { from, to }, field: 'dueDate', currency: currency || undefined, partyId: partyId || undefined, status: (status || undefined) as any }), [docType, from, to, currency, partyId, status]);
  const totals: AgingBucketTotals = useMemo(() => computeAging(docs as any, docType, new Date()), [docs, docType]);
  // Normalize to pivot currency ONLY for health indicators
  const docsPivot = useMemo(() => (
    docs.map(d => ({
      ...d,
      amount: convert(d.amount, (d as any).currency, pivotCurrency, DEMO_RATES),
      paidAmount: convert(d.paidAmount, (d as any).currency, pivotCurrency, DEMO_RATES),
      currency: pivotCurrency,
    }))
  ), [docs, pivotCurrency]);
  const health = useMemo(() => computeGlobalHealth(docsPivot as any, new Date()), [docsPivot]);
  const currencies = listCurrencies();
  const parties = listParties(docType);
  const pivotOptions = Object.keys(DEMO_RATES);

  const exportCsv = () => {
    const rows = [
      { bucket: 'À échéance', amount: totals.current },
      { bucket: '1–30 j', amount: totals.d1_30 },
      { bucket: '31–60 j', amount: totals.d31_60 },
      { bucket: '61–90 j', amount: totals.d61_90 },
      { bucket: '90j+', amount: totals.d91p },
      { bucket: 'Total', amount: totals.total },
    ];
    const csv = toCsv(rows, ['bucket', 'amount']);
    downloadCsv(`aging-${docType}.csv`, csv);
  };

  const exportPdf = () => {
    printElementToPdf('aging-report', `Aging ${docType}`);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Suivi des créances et dettes – Échéances</h1>
      <p className="text-sm text-muted-foreground">Répartition des montants dus par tranches d'ancienneté (échéance). Choisir créances (clients) ou dettes (fournisseurs). Filtrer par période d'échéance.</p>

      <Card className="p-4 space-y-4" id="aging-report">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="text-sm font-medium">Type de documents</label>
            <Select value={docType} onValueChange={(v) => setDocType(v as DocType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="receivable">Créances (Clients)</SelectItem>
                <SelectItem value="payable">Dettes (Fournisseurs)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Échéance de</label>
            <input type="date" className="border rounded-md p-2 w-full" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">à</label>
            <input type="date" className="border rounded-md p-2 w-full" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Devise</label>
            <select className="border rounded-md p-2 w-full" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="">Toutes</option>
              {currencies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Client/Fournisseur</label>
            <select className="border rounded-md p-2 w-full" value={partyId} onChange={(e) => setPartyId(e.target.value)}>
              <option value="">Tous</option>
              {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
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
            <label className="text-sm font-medium">Devise pivot (santé)</label>
            <select className="border rounded-md p-2 w-full" value={pivotCurrency} onChange={(e) => setPivotCurrency(e.target.value)}>
              {pivotOptions.map(pc => <option key={pc} value={pc}>{pc}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button className="border rounded-md px-3 py-2" onClick={exportCsv}>Export CSV</button>
            <button className="border rounded-md px-3 py-2" onClick={exportPdf}>Export PDF</button>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-5 text-sm font-medium text-muted-foreground">
          <div>À échéance</div>
          <div>1–30 j</div>
          <div>31–60 j</div>
          <div>61–90 j</div>
          <div>90j+</div>
        </div>
        <div className="grid grid-cols-5 text-lg">
          <div>{formatCurrency(totals.current)}</div>
          <div>{formatCurrency(totals.d1_30)}</div>
          <div>{formatCurrency(totals.d31_60)}</div>
          <div>{formatCurrency(totals.d61_90)}</div>
          <div>{formatCurrency(totals.d91p)}</div>
        </div>
        <Separator />
        <div className="flex justify-between flex-wrap gap-4 items-end">
          <div className="space-y-1 text-sm">
            <div className="text-muted-foreground">Documents ouverts</div>
            <div className="text-lg font-medium">{docType === 'receivable' ? health.receivables.openDocuments : health.payables.openDocuments}</div>
          </div>
          <div className="space-y-1 text-sm">
            <div className="text-muted-foreground">En retard (%)</div>
            <div className="text-lg font-medium">{((docType === 'receivable' ? health.receivables.percentOverdue : health.payables.percentOverdue) * 100).toFixed(0)}%</div>
          </div>
          <div className="space-y-1 text-sm">
            <div className="text-muted-foreground">Retard moyen pondéré (jours)</div>
            <div className="text-lg font-medium">{(docType === 'receivable' ? health.receivables.weightedAvgDaysOverdue : health.payables.weightedAvgDaysOverdue).toFixed(1)}</div>
          </div>
          <div className="space-y-1 text-sm">
            <div className="text-muted-foreground">Total en retard</div>
            <div className="text-lg font-semibold">{new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(docType === 'receivable' ? health.receivables.overdueOutstanding : health.payables.overdueOutstanding)}</div>
          </div>
          <div className="space-y-1 text-sm">
            <div className="text-muted-foreground">Encours total</div>
            <div className="text-xl font-bold">{new Intl.NumberFormat(undefined, { style: 'currency', currency: pivotCurrency, maximumFractionDigits: 0 }).format(docType === 'receivable' ? health.receivables.totalOutstanding : health.payables.totalOutstanding)}</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AgingReport;
