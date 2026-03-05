import React, { useMemo, useState } from 'react';
import { useJournals } from '@/lib/journals/context';
import { useAccounts } from '@/lib/accounts/context';
import { useTiers } from '@/lib/tiers/context';
import { useSettings } from '@/lib/settings/context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';

const Interrogation: React.FC = () => {
  const { journals, entries, unletterLines } = useJournals();
  const { accounts } = useAccounts();
  const { tiers } = useTiers();
  const { settings } = useSettings();

  const [journalId, setJournalId] = useState<string>('');
  const [companyId, setCompanyId] = useState<string>('');
  const [accountId, setAccountId] = useState<string>('');
  const [tierId, setTierId] = useState<string>('');
  const [from, setFrom] = useState<string>(''); // yyyy-mm
  const [to, setTo] = useState<string>(''); // yyyy-mm
  const [text, setText] = useState<string>('');
  const [letterFilter, setLetterFilter] = useState<'all' | 'lettered' | 'unlettered'>('all');
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<string>('');
  const [letterExact, setLetterExact] = useState<string>('');

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (companyId && e.companyId !== companyId) return false;
      if (journalId && e.journalId !== journalId) return false;
      if (accountId && !e.lignes.some(l => l.compteId === accountId)) return false;
      if (tierId && e.tiersId !== tierId) return false;
      if (from && e.date < `${from}-01`) return false;
      if (to && e.date > `${to}-31`) return false;
      if (text) {
        const t = text.toLowerCase();
        const hit = (e.reference||'').toLowerCase().includes(t)
          || (e.piece||'').toLowerCase().includes(t)
          || (e.facture||'').toLowerCase().includes(t)
          || (e.libelle||'').toLowerCase().includes(t);
        if (!hit) return false;
      }
      return true;
    });
  }, [entries, companyId, journalId, accountId, tierId, from, to, text]);

  const toggle = (key: string) => setSelection(prev => ({ ...prev, [key]: !prev[key] }));

  const doUnletter = () => {
    setMsg('');
    const refs = filtered.flatMap(e => e.lignes.map(l => ({ e, l })))
      .filter(({ e, l }) => selection[`${e.id}:${l.id}`] && l.lettrageId)
      .map(({ e, l }) => ({ entryId: e.id, lineId: l.id }));
    if (refs.length === 0) { setMsg('Sélectionnez des lignes lettrées.'); return; }
    const count = unletterLines(refs);
    setSelection({});
    setMsg(`${count} ligne(s) délettrée(s).`);
  };

  const totals = useMemo(() => {
    const debit = filtered.reduce((s, e) => s + e.lignes.reduce((ls, l) => ls + (l.debit||0), 0), 0);
    const credit = filtered.reduce((s, e) => s + e.lignes.reduce((ls, l) => ls + (l.credit||0), 0), 0);
    return { debit, credit };
  }, [filtered]);

  const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n || 0);

  const accMap = useMemo(() => new Map(accounts.map(a => [a.id, `${a.code} - ${a.name}`])), [accounts]);
  const journalMap = useMemo(() => new Map(journals.map(j => [j.id, `${j.code} - ${j.intitule}`])), [journals]);
  const tierMap = useMemo(() => new Map(tiers.map(t => [t.id, `${t.numeroCompte} - ${t.intitule}`])), [tiers]);

  const visibleRows = useMemo(() => {
    const rows = [] as Array<{
      key: string;
      journal: string;
      date: string;
      piece: string;
      facture: string;
      reference: string;
      compte: string;
      libelle: string;
      lettrage: string;
      debit: number;
      credit: number;
      entryId: string;
      lineId: string;
    }>;
    for (const e of filtered) {
      for (const l of e.lignes) {
        const passLetterFilter = (letterFilter === 'all') || (letterFilter === 'lettered' ? !!l.lettrageId : !l.lettrageId);
        if (!passLetterFilter) continue;
        if (letterExact && (l.lettrageId || '').toLowerCase() !== letterExact.toLowerCase()) continue;
        rows.push({
          key: `${e.id}:${l.id}`,
          journal: journalMap.get(e.journalId) || e.journalId,
          date: e.date,
          piece: e.piece || '',
          facture: e.facture || '',
          reference: e.reference || '',
          compte: accMap.get(l.compteId || '') || l.compteCode || '',
          libelle: l.libelle,
          lettrage: l.lettrageId || '',
          debit: l.debit || 0,
          credit: l.credit || 0,
          entryId: e.id,
          lineId: l.id,
        });
      }
    }
    return rows;
  }, [filtered, letterFilter, letterExact, journalMap, accMap]);

  const exportCSV = () => {
    const headers = ['Journal','Date','Piece','Facture','Reference','Compte','Libelle','Lettrage','Debit','Credit'];
    const lines = visibleRows.map(r => [r.journal, r.date, r.piece, r.facture, r.reference, r.compte, r.libelle, r.lettrage, String(r.debit), String(r.credit)]);
    const csv = [headers, ...lines].map(row => row.map(v => '"' + String(v).replace(/"/g,'""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interrogation_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const win = window.open('', 'printWindow');
    if (!win) return;
    const rowsHtml = visibleRows.map(r => `<tr>
      <td>${r.journal}</td>
      <td>${r.date}</td>
      <td>${r.piece}</td>
      <td>${r.facture}</td>
      <td>${r.reference}</td>
      <td>${r.compte}</td>
      <td>${r.libelle}</td>
      <td>${r.lettrage}</td>
      <td style='text-align:right'>${r.debit}</td>
      <td style='text-align:right'>${r.credit}</td>
    </tr>`).join('');
    win.document.write(`<!DOCTYPE html><html><head><title>Interrogation</title>
      <style>body{font-family:system-ui,Segoe UI,Arial,sans-serif;padding:16px} table{width:100%;border-collapse:collapse} th,td{border:1px solid #ddd;padding:6px;font-size:12px} th{background:#f5f5f5;text-align:left}</style>
    </head><body>
      <h3>Interrogation — ${new Date().toLocaleString('fr-FR')}</h3>
      <table><thead><tr>
        <th>Journal</th><th>Date</th><th>N° pièce</th><th>N° facture</th><th>Référence</th><th>Compte</th><th>Libellé</th><th>Lettrage</th><th>Débit</th><th>Crédit</th>
      </tr></thead><tbody>
      ${rowsHtml}
      </tbody></table>
    </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interrogation des écritures</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <Label>Société</Label>
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger><SelectValue placeholder="Toutes" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Toutes</SelectItem>
                  {settings.companies.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.raisonSociale}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Journal</Label>
              <Select value={journalId} onValueChange={setJournalId}>
                <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous</SelectItem>
                  {journals.map(j => (
                    <SelectItem key={j.id} value={j.id}>{j.code} - {j.intitule}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Compte</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous</SelectItem>
                  {accounts.map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Tiers</Label>
              <Select value={tierId} onValueChange={setTierId}>
                <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous</SelectItem>
                  {tiers.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.numeroCompte} - {t.intitule}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Période (de)</Label>
              <Input type="month" value={from} onChange={(e)=>setFrom(e.target.value)} />
            </div>
            <div>
              <Label>Période (à)</Label>
              <Input type="month" value={to} onChange={(e)=>setTo(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <Label>Recherche (référence / pièce / facture / libellé)</Label>
              <Input value={text} onChange={(e)=>setText(e.target.value)} placeholder="Filtrer..." />
            </div>
            <div>
              <Label>Lettrage</Label>
              <Select value={letterFilter} onValueChange={(v)=>setLetterFilter(v as any)}>
                <SelectTrigger><SelectValue placeholder="Tous" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="lettered">Uniquement lettrées</SelectItem>
                  <SelectItem value="unlettered">Uniquement non lettrées</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Réf. lettrage exacte</Label>
                <Input value={letterExact} onChange={(e)=>setLetterExact(e.target.value)} placeholder="Ex: RAPP-0001" />
              </div>
              <div className="flex items-end gap-2">
                <Button variant="outline" onClick={exportCSV}>Export CSV</Button>
                <Button onClick={exportPDF}>Export PDF</Button>
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sélect.</TableHead>
                  <TableHead>Journal</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>N° pièce</TableHead>
                  <TableHead>N° facture</TableHead>
                  <TableHead>Référence</TableHead>
                  <TableHead>Compte</TableHead>
                  <TableHead>Libellé</TableHead>
                  <TableHead>Lettrage</TableHead>
                  <TableHead className="text-right">Débit</TableHead>
                  <TableHead className="text-right">Crédit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map(r => {
                  const key = r.key;
                  return (
                    <TableRow key={key}>
                      <TableCell><input type="checkbox" checked={!!selection[key]} onChange={()=>toggle(key)} /></TableCell>
                      <TableCell>{r.journal}</TableCell>
                      <TableCell>{r.date}</TableCell>
                      <TableCell>{r.piece}</TableCell>
                      <TableCell>{r.facture}</TableCell>
                      <TableCell>{r.reference}</TableCell>
                      <TableCell>{r.compte}</TableCell>
                      <TableCell>{r.libelle}</TableCell>
                      <TableCell>{r.lettrage ? <Badge variant="secondary">{r.lettrage}</Badge> : ''}</TableCell>
                      <TableCell className="text-right">{fmt(r.debit)}</TableCell>
                      <TableCell className="text-right">{fmt(r.credit)}</TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center text-sm text-muted-foreground">Aucune écriture pour les critères choisis.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="text-sm text-muted-foreground">{msg}</div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={doUnletter}>Annuler lettrage</Button>
              <div className="flex justify-end gap-8 text-sm">
                <div>Total Débit: <span className="font-semibold">{fmt(totals.debit)}</span></div>
                <div>Total Crédit: <span className="font-semibold">{fmt(totals.credit)}</span></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Interrogation;
