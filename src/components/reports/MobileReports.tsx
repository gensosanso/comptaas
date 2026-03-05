import React, { useEffect, useMemo, useState } from 'react';
import { useJournals } from '@/lib/journals/context';
import { useSettings } from '@/lib/settings/context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

function toISO(d: Date) { return d.toISOString().slice(0,10); }
function parseISO(s?: string) { return s ? new Date(s + 'T00:00:00') : new Date(); }

type PeriodType = 'day' | 'month' | 'year';

const MobileReports: React.FC = () => {
  const { entries } = useJournals();
  const { settings } = useSettings();

  const [periodType, setPeriodType] = useState<PeriodType>('day');
  const [refDate, setRefDate] = useState<string>(toISO(new Date()));
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:reports_mobile:company';

  useEffect(() => {
    try { const s = localStorage.getItem(companyFilterKey); if (s !== null) setCompanyFilter(s); } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(companyFilterKey, companyFilter); } catch {}
  }, [companyFilter]);

  const { start, end } = useMemo(() => {
    const d = parseISO(refDate);
    const start = new Date(d);
    const end = new Date(d);
    if (periodType === 'day') {
      // start = d, end = d
    } else if (periodType === 'month') {
      start.setDate(1);
      end.setMonth(end.getMonth() + 1); end.setDate(0);
    } else { // year
      start.setMonth(0,1);
      end.setMonth(12,0);
    }
    // Normalize times
    start.setHours(0,0,0,0); end.setHours(23,59,59,999);
    return { start, end };
  }, [periodType, refDate]);

  // Helpers to pick lines by account classes
  type Totals = { debit: number; credit: number };
  const sumLines = (pred: (code?: string)=>boolean) => {
    let before: Totals = { debit: 0, credit: 0 };
    let inPeriod: Totals = { debit: 0, credit: 0 };
    for (const e of entries) {
      if (companyFilter && (e as any).companyId && (e as any).companyId !== companyFilter) continue;
      const eDate = parseISO(e.date);
      for (const l of e.lignes) {
        if (!pred(l.compteCode)) continue;
        const d = l.debit || 0; const c = l.credit || 0;
        if (eDate < start) { before.debit += d; before.credit += c; }
        else if (eDate <= end) { inPeriod.debit += d; inPeriod.credit += c; }
      }
    }
    return { before, inPeriod };
  };

  // Cash 570: entrée si débit, sortie si crédit. Solde = débit - crédit
  const cash = useMemo(() => {
    const { before, inPeriod } = sumLines(code => (code||'').startsWith('570'));
    const opening = before.debit - before.credit;
    const entree = inPeriod.debit;
    const sortie = inPeriod.credit;
    const closing = opening + (inPeriod.debit - inPeriod.credit);
    return { opening, entree, sortie, closing };
  }, [entries, companyFilter, start, end]);

  // Bank 512: entrée si débit, sortie si crédit. Solde = débit - crédit
  const bank = useMemo(() => {
    const { before, inPeriod } = sumLines(code => (code||'').startsWith('512'));
    const opening = before.debit - before.credit;
    const entree = inPeriod.debit;
    const sortie = inPeriod.credit;
    const closing = opening + (inPeriod.debit - inPeriod.credit);
    return { opening, entree, sortie, closing };
  }, [entries, companyFilter, start, end]);

  // Revenues: classe 7 et 8 paires (82,84,86) — entrée = crédit, sortie = débit
  const revenues = useMemo(() => {
    const { before, inPeriod } = sumLines(code => {
      const c = (code||'');
      return c.startsWith('7') || c.startsWith('82') || c.startsWith('84') || c.startsWith('86');
    });
    const opening = before.credit - before.debit;
    const entree = inPeriod.credit;
    const sortie = inPeriod.debit;
    const closing = opening + (inPeriod.credit - inPeriod.debit);
    return { opening, entree, sortie, closing };
  }, [entries, companyFilter, start, end]);

  // Expenses: classe 6 et 8 impaires (81,83,85) — entrée = débit, sortie = crédit
  const expenses = useMemo(() => {
    const { before, inPeriod } = sumLines(code => {
      const c = (code||'');
      return c.startsWith('6') || c.startsWith('81') || c.startsWith('83') || c.startsWith('85');
    });
    const opening = before.debit - before.credit;
    const entree = inPeriod.debit;
    const sortie = inPeriod.credit;
    const closing = opening + (inPeriod.debit - inPeriod.credit);
    return { opening, entree, sortie, closing };
  }, [entries, companyFilter, start, end]);

  type Detail = {
    id: string;
    date: string;
    journalId?: string;
    piece?: string;
    reference?: string;
    facture?: string;
    compteCode?: string;
    libelle?: string;
    debit: number;
    credit: number;
  };

  const detailsFor = (pred: (code?: string)=>boolean): Detail[] => {
    const arr: Detail[] = [];
    for (const e of entries) {
      if (companyFilter && (e as any).companyId && (e as any).companyId !== companyFilter) continue;
      const eDate = parseISO(e.date);
      if (eDate < start || eDate > end) continue;
      for (const l of e.lignes) {
        if (!pred(l.compteCode)) continue;
        arr.push({
          id: `${(e as any).id ?? e.date}:${l.id ?? l.compteCode}`,
          date: e.date,
          journalId: (e as any).journalId || (e as any).journal,
          piece: (e as any).piece,
          reference: (e as any).reference,
          facture: (e as any).facture,
          compteCode: l.compteCode,
          libelle: l.libelle,
          debit: l.debit || 0,
          credit: l.credit || 0,
        });
      }
    }
    return arr.sort((a,b) => (a.date < b.date ? 1 : -1));
  };

  const cashDetails = useMemo(() => detailsFor(code => (code||'').startsWith('570')), [entries, companyFilter, start, end]);
  const bankDetails = useMemo(() => detailsFor(code => (code||'').startsWith('512')), [entries, companyFilter, start, end]);
  const revenueDetails = useMemo(() => detailsFor(code => {
    const c = (code||''); return c.startsWith('7') || c.startsWith('82') || c.startsWith('84') || c.startsWith('86');
  }), [entries, companyFilter, start, end]);
  const expenseDetails = useMemo(() => detailsFor(code => {
    const c = (code||''); return c.startsWith('6') || c.startsWith('81') || c.startsWith('83') || c.startsWith('85');
  }), [entries, companyFilter, start, end]);

  const [open, setOpen] = useState<{cash:boolean; bank:boolean; rev:boolean; exp:boolean}>({ cash:false, bank:false, rev:false, exp:false });

  const fmt = (n: number) => (n || 0).toLocaleString('fr-FR', { maximumFractionDigits: 0 }) + ' XAF';

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">Rapports (lecture mobile)</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <div>
          <Label>Période</Label>
          <Select value={periodType} onValueChange={(v)=>setPeriodType(v as PeriodType)}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Jour</SelectItem>
              <SelectItem value="month">Mois</SelectItem>
              <SelectItem value="year">Année</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Date de référence</Label>
          <input type="date" className="w-full border rounded px-3 py-2" value={refDate} onChange={(e)=>setRefDate(e.target.value)} />
        </div>
        <div>
          <Label>Société</Label>
          <Select value={companyFilter} onValueChange={setCompanyFilter}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Toutes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Toutes</SelectItem>
              {settings.companies.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.raisonSociale}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2">
          <h2 className="font-semibold">Caisse</h2>
          <div className="flex justify-between"><span>Solde d'ouverture</span><span className="font-medium">{fmt(cash.opening)}</span></div>
          <div className="flex justify-between"><span>Mouvement entrée</span><span className="text-green-600 font-medium">{fmt(cash.entree)}</span></div>
          <div className="flex justify-between"><span>Mouvement sortie</span><span className="text-red-600 font-medium">{fmt(cash.sortie)}</span></div>
          <Separator />
          <div className="flex justify-between"><span>Solde de clôture</span><span className="font-bold">{fmt(cash.closing)}</span></div>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={()=>setOpen(o=>({...o, cash:!o.cash}))}>{open.cash ? 'Masquer' : 'Voir'} détails</Button>
          </div>
          {open.cash && (
            <div className="mt-2 border rounded">
              <div className="grid grid-cols-6 gap-2 text-xs font-semibold p-2 bg-muted/50">
                <div>Date</div><div>Journal</div><div>Pièce</div><div>Compte</div><div>Libellé</div><div className="text-right">Débit / Crédit</div>
              </div>
              <div className="divide-y">
                {cashDetails.map(d => (
                  <div key={d.id} className="grid grid-cols-6 gap-2 p-2 text-xs">
                    <div>{d.date}</div>
                    <div>{d.journalId || ''}</div>
                    <div>{d.piece || d.reference || d.facture || ''}</div>
                    <div>{d.compteCode}</div>
                    <div className="truncate" title={d.libelle}>{d.libelle}</div>
                    <div className="text-right">{(d.debit||0).toLocaleString('fr-FR')} / {(d.credit||0).toLocaleString('fr-FR')}</div>
                  </div>
                ))}
                {cashDetails.length === 0 && (<div className="p-2 text-xs text-muted-foreground">Aucun mouvement sur la période</div>)}
              </div>
            </div>
          )}
        </Card>
        <Card className="p-4 space-y-2">
          <h2 className="font-semibold">Banque</h2>
          <div className="flex justify-between"><span>Solde d'ouverture</span><span className="font-medium">{fmt(bank.opening)}</span></div>
          <div className="flex justify-between"><span>Mouvement entrée</span><span className="text-green-600 font-medium">{fmt(bank.entree)}</span></div>
          <div className="flex justify-between"><span>Mouvement sortie</span><span className="text-red-600 font-medium">{fmt(bank.sortie)}</span></div>
          <Separator />
          <div className="flex justify-between"><span>Solde de clôture</span><span className="font-bold">{fmt(bank.closing)}</span></div>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={()=>setOpen(o=>({...o, bank:!o.bank}))}>{open.bank ? 'Masquer' : 'Voir'} détails</Button>
          </div>
          {open.bank && (
            <div className="mt-2 border rounded">
              <div className="grid grid-cols-6 gap-2 text-xs font-semibold p-2 bg-muted/50">
                <div>Date</div><div>Journal</div><div>Pièce</div><div>Compte</div><div>Libellé</div><div className="text-right">Débit / Crédit</div>
              </div>
              <div className="divide-y">
                {bankDetails.map(d => (
                  <div key={d.id} className="grid grid-cols-6 gap-2 p-2 text-xs">
                    <div>{d.date}</div>
                    <div>{d.journalId || ''}</div>
                    <div>{d.piece || d.reference || d.facture || ''}</div>
                    <div>{d.compteCode}</div>
                    <div className="truncate" title={d.libelle}>{d.libelle}</div>
                    <div className="text-right">{(d.debit||0).toLocaleString('fr-FR')} / {(d.credit||0).toLocaleString('fr-FR')}</div>
                  </div>
                ))}
                {bankDetails.length === 0 && (<div className="p-2 text-xs text-muted-foreground">Aucun mouvement sur la période</div>)}
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2">
          <h2 className="font-semibold">Recettes / Produits (7, 82, 84, 86)</h2>
          <div className="flex justify-between"><span>Solde d'ouverture</span><span className="font-medium">{fmt(revenues.opening)}</span></div>
          <div className="flex justify-between"><span>Mouvement entrée (Crédit)</span><span className="text-green-600 font-medium">{fmt(revenues.entree)}</span></div>
          <div className="flex justify-between"><span>Mouvement sortie (Débit)</span><span className="text-red-600 font-medium">{fmt(revenues.sortie)}</span></div>
          <Separator />
          <div className="flex justify-between"><span>Solde de clôture</span><span className="font-bold">{fmt(revenues.closing)}</span></div>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={()=>setOpen(o=>({...o, rev:!o.rev}))}>{open.rev ? 'Masquer' : 'Voir'} détails</Button>
          </div>
          {open.rev && (
            <div className="mt-2 border rounded">
              <div className="grid grid-cols-6 gap-2 text-xs font-semibold p-2 bg-muted/50">
                <div>Date</div><div>Journal</div><div>Pièce</div><div>Compte</div><div>Libellé</div><div className="text-right">Débit / Crédit</div>
              </div>
              <div className="divide-y">
                {revenueDetails.map(d => (
                  <div key={d.id} className="grid grid-cols-6 gap-2 p-2 text-xs">
                    <div>{d.date}</div>
                    <div>{d.journalId || ''}</div>
                    <div>{d.piece || d.reference || d.facture || ''}</div>
                    <div>{d.compteCode}</div>
                    <div className="truncate" title={d.libelle}>{d.libelle}</div>
                    <div className="text-right">{(d.debit||0).toLocaleString('fr-FR')} / {(d.credit||0).toLocaleString('fr-FR')}</div>
                  </div>
                ))}
                {revenueDetails.length === 0 && (<div className="p-2 text-xs text-muted-foreground">Aucun mouvement sur la période</div>)}
              </div>
            </div>
          )}
        </Card>
        <Card className="p-4 space-y-2">
          <h2 className="font-semibold">Dépenses / Charges (6, 81, 83, 85)</h2>
          <div className="flex justify-between"><span>Solde d'ouverture</span><span className="font-medium">{fmt(expenses.opening)}</span></div>
          <div className="flex justify-between"><span>Mouvement entrée (Débit)</span><span className="text-green-600 font-medium">{fmt(expenses.entree)}</span></div>
          <div className="flex justify-between"><span>Mouvement sortie (Crédit)</span><span className="text-red-600 font-medium">{fmt(expenses.sortie)}</span></div>
          <Separator />
          <div className="flex justify-between"><span>Solde de clôture</span><span className="font-bold">{fmt(expenses.closing)}</span></div>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={()=>setOpen(o=>({...o, exp:!o.exp}))}>{open.exp ? 'Masquer' : 'Voir'} détails</Button>
          </div>
          {open.exp && (
            <div className="mt-2 border rounded">
              <div className="grid grid-cols-6 gap-2 text-xs font-semibold p-2 bg-muted/50">
                <div>Date</div><div>Journal</div><div>Pièce</div><div>Compte</div><div>Libellé</div><div className="text-right">Débit / Crédit</div>
              </div>
              <div className="divide-y">
                {expenseDetails.map(d => (
                  <div key={d.id} className="grid grid-cols-6 gap-2 p-2 text-xs">
                    <div>{d.date}</div>
                    <div>{d.journalId || ''}</div>
                    <div>{d.piece || d.reference || d.facture || ''}</div>
                    <div>{d.compteCode}</div>
                    <div className="truncate" title={d.libelle}>{d.libelle}</div>
                    <div className="text-right">{(d.debit||0).toLocaleString('fr-FR')} / {(d.credit||0).toLocaleString('fr-FR')}</div>
                  </div>
                ))}
                {expenseDetails.length === 0 && (<div className="p-2 text-xs text-muted-foreground">Aucun mouvement sur la période</div>)}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default MobileReports;
