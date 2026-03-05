import React, { useMemo, useState } from 'react';
import { useJournals } from '@/lib/journals/context';
import { useSettings } from '@/lib/settings/context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface LineRef { entryId: string; lineId: string; debit: number; credit: number; }

const Lettrage: React.FC = () => {
  const { journals, entries, letterLines } = useJournals();
  const { settings } = useSettings();
  const [companyId, setCompanyId] = useState<string>('');
  const [journalId, setJournalId] = useState<string>('');
  const [month, setMonth] = useState<string>(''); // yyyy-mm
  const [filterText, setFilterText] = useState<string>('');
  const [selection, setSelection] = useState<Record<string, boolean>>({}); // key: `${entryId}:${lineId}`
  const [ref, setRef] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const filtered = useMemo(() => {
    return entries.filter(e => {
      if (companyId && e.companyId !== companyId) return false;
      if (journalId && e.journalId !== journalId) return false;
      if (month && !e.date.startsWith(month)) return false;
      if (filterText) {
        const t = filterText.toLowerCase();
        const hit = (e.reference||'').toLowerCase().includes(t)
          || (e.piece||'').toLowerCase().includes(t)
          || (e.facture||'').toLowerCase().includes(t)
          || (e.libelle||'').toLowerCase().includes(t);
        if (!hit) return false;
      }
      return true;
    });
  }, [entries, companyId, journalId, month, filterText]);

  const selectableLines: LineRef[] = useMemo(() => {
    const out: LineRef[] = [];
    for (const e of filtered) {
      for (const l of e.lignes) {
        if (l.lettrageId) continue; // déjà lettré
        out.push({ entryId: e.id, lineId: l.id, debit: l.debit || 0, credit: l.credit || 0 });
      }
    }
    return out;
  }, [filtered]);

  const totals = useMemo(() => {
    let d = 0, c = 0;
    for (const lr of selectableLines) {
      const key = `${lr.entryId}:${lr.lineId}`;
      if (selection[key]) { d += lr.debit; c += lr.credit; }
    }
    return { debit: d, credit: c, balanced: Math.abs(d - c) < 1e-6 };
  }, [selection, selectableLines]);

  const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n || 0);

  const toggle = (key: string) => setSelection(prev => ({ ...prev, [key]: !prev[key] }));

  const doLetter = () => {
    setError(''); setSuccess('');
    const refs = Object.entries(selection)
      .filter(([, v]) => v)
      .map(([k]) => { const [entryId, lineId] = k.split(':'); return { entryId, lineId }; });
    if (refs.length < 2) { setError('Sélectionnez au moins deux lignes.'); return; }
    if (!totals.balanced) { setError('Sélection non équilibrée (débit ≠ crédit).'); return; }
    try {
      const id = letterLines(refs, ref);
      setSuccess(`Lettrage effectué: ${id}`);
      setSelection({});
      setRef('');
    } catch (e: any) {
      setError(e?.message || 'Erreur de lettrage.');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Lettrage des écritures</CardTitle>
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
              <Label>Période</Label>
              <Input type="month" value={month} onChange={(e)=>setMonth(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Label>Recherche</Label>
              <Input placeholder="Référence / Pièce / Facture / Libellé" value={filterText} onChange={(e)=>setFilterText(e.target.value)} />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sélect.</TableHead>
                  <TableHead>Écriture</TableHead>
                  <TableHead>Compte</TableHead>
                  <TableHead>Libellé</TableHead>
                  <TableHead className="text-right">Débit</TableHead>
                  <TableHead className="text-right">Crédit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.flatMap(e => e.lignes.filter(l => !l.lettrageId).map(l => {
                  const key = `${e.id}:${l.id}`;
                  return (
                    <TableRow key={key}>
                      <TableCell>
                        <input type="checkbox" checked={!!selection[key]} onChange={()=>toggle(key)} />
                      </TableCell>
                      <TableCell>{e.date} • {e.journalId} • {e.reference || ''}</TableCell>
                      <TableCell>{l.compteCode || l.compteId || ''}</TableCell>
                      <TableCell>{l.libelle}</TableCell>
                      <TableCell className="text-right">{fmt(l.debit)}</TableCell>
                      <TableCell className="text-right">{fmt(l.credit)}</TableCell>
                    </TableRow>
                  );
                }))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-sm text-muted-foreground">Aucune écriture disponible.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="text-sm">Total sélectionné — Débit: <b>{fmt(totals.debit)}</b> • Crédit: <b>{fmt(totals.credit)}</b> {totals.balanced ? '• Équilibré' : '• Non équilibré'}</div>
            <div className="flex items-end gap-2">
              <div>
                <Label>Référence lettrage (optionnelle)</Label>
                <Input value={ref} onChange={(e)=>setRef(e.target.value)} placeholder="Ex: RAPP-0001" />
              </div>
              <Button onClick={doLetter} disabled={!totals.balanced}>Lettrer</Button>
            </div>
          </div>

          {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
          {success && <div className="mt-3 text-sm text-green-600">{success}</div>}
        </CardContent>
      </Card>
    </div>
  );
};

export default Lettrage;
