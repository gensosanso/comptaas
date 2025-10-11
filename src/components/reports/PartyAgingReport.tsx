import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { computePartyAging, type DocType, type PartyAgingRow } from '@/lib/reports/aging';
import { getDocs, listCurrencies, listParties } from '@/lib/store/localData';
import { toCsv, downloadCsv } from '@/lib/export/csv';
import { printElementToPdf } from '@/lib/export/pdf';

const formatCurrency = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);

const PartyAgingReport: React.FC = () => {
  const [docType, setDocType] = useState<DocType>('receivable');
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [currency, setCurrency] = useState<string>('');
  const [partyId, setPartyId] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  const docs = useMemo(() => getDocs({ type: docType, range: { from, to }, field: 'dueDate', currency: currency || undefined, partyId: partyId || undefined, status: (status || undefined) as any }), [docType, from, to, currency, partyId, status]);
  const rows: PartyAgingRow[] = useMemo(() => computePartyAging(docs as any, docType, new Date()), [docs, docType]);
  const currencies = listCurrencies();
  const parties = listParties(docType);

  const exportCsv = () => {
    const csv = toCsv(rows.map(r => ({ party: r.partyName, current: r.current, d1_30: r.d1_30, d31_60: r.d31_60, d61_90: r.d61_90, d91p: r.d91p, total: r.total })),
      ['party', 'current', 'd1_30', 'd31_60', 'd61_90', 'd91p', 'total']);
    downloadCsv(`party-aging-${docType}.csv`, csv);
  };

  const exportPdf = () => {
    printElementToPdf('party-aging-report', `Party Aging ${docType}`);
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Suivi par client/fournisseur – Créances/Dettes</h1>
      <p className="text-sm text-muted-foreground">Montants dus par partie, ventilés par tranches d'ancienneté. Filtrer par période d'échéance.</p>

      <Card className="p-4 space-y-4" id="party-aging-report">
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
            <label className="text-sm font-medium">Échéance de</label>
            <input type="date" className="border rounded-md p-2 w-full" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">à</label>
            <input type="date" className="border rounded-md p-2 w-full" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button className="border rounded-md px-3 py-2" onClick={exportCsv}>Export CSV</button>
            <button className="border rounded-md px-3 py-2" onClick={exportPdf}>Export PDF</button>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-7 text-sm font-medium text-muted-foreground">
          <div>Partie</div>
          <div className="text-right">À échéance</div>
          <div className="text-right">1–30 j</div>
          <div className="text-right">31–60 j</div>
          <div className="text-right">61–90 j</div>
          <div className="text-right">90j+</div>
          <div className="text-right">Total</div>
        </div>
        {rows.map((r) => (
          <div key={r.partyName} className="grid grid-cols-7 text-sm py-1 border-b last:border-b-0">
            <div className="truncate" title={r.partyName}>{r.partyName}</div>
            <div className="text-right">{formatCurrency(r.current)}</div>
            <div className="text-right">{formatCurrency(r.d1_30)}</div>
            <div className="text-right">{formatCurrency(r.d31_60)}</div>
            <div className="text-right">{formatCurrency(r.d61_90)}</div>
            <div className="text-right">{formatCurrency(r.d91p)}</div>
            <div className="text-right font-medium">{formatCurrency(r.total)}</div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Aucune donnée.</p>}
      </Card>
    </div>
  );
};

export default PartyAgingReport;
