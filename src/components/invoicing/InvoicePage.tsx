import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '@/lib/settings/context';
import { useJournals } from '@/lib/journals/context';
import { useAccounts } from '@/lib/accounts/context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface LineItem {
  id: string;
  articleId?: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

const currency = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF' }).format(n || 0);

const InvoicePage: React.FC = () => {
  const { settings, addInvoice, removeInvoice, updateInvoice } = useSettings();
  const { addEntry } = useJournals();
  const { accounts } = useAccounts();

  const vatOptions = useMemo(() => {
    const actives = settings.vatRates.filter(r => r.active);
    return settings.allowNoTax ? actives : actives.filter(r => r.rate !== 0);
  }, [settings.vatRates, settings.allowNoTax]);

  const [clientId, setClientId] = useState<string>('');
  const client = useMemo(() => (settings.clients ?? []).find(c => c.id === clientId) ?? null, [settings.clients, clientId]);

  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [issueDate, setIssueDate] = useState<string>(() => new Date().toISOString().slice(0,10));
  const [dueDate, setDueDate] = useState<string>(() => new Date().toISOString().slice(0,10));
  const [vatId, setVatId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [items, setItems] = useState<LineItem[]>([
    { id: crypto.randomUUID?.() ?? String(Date.now()), description: '', quantity: 1, unitPrice: 0 }
  ]);
  const [paymentModeByInvoice, setPaymentModeByInvoice] = useState<Record<string, 'banque'|'caisse'>>({});
  const [bankAccountByInvoice, setBankAccountByInvoice] = useState<Record<string, string>>({});
  const bankAccounts = useMemo(() => (accounts ?? []).filter(a => a.code?.startsWith('512')), [accounts]);
  const activeCompanyId = settings.activeCompanyId ?? 'none';
  const lastBankKey = `comptasaas:last_bank_account:${activeCompanyId}`;
  const [lastBankAccountId, setLastBankAccountId] = useState<string>('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(lastBankKey);
      if (saved) setLastBankAccountId(saved);
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCompanyId]);

  useEffect(() => {
    if (!client) return;
    const baseDate = new Date(issueDate || new Date());
    const days = client.conditionsPaiementJours ?? 0;
    const d = new Date(baseDate);
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().slice(0,10));
    const suggestedVat = client.defaultVatId ?? settings.defaultVatId ?? '';
    setVatId(suggestedVat || '');
  }, [clientId]);

  const subtotal = useMemo(() => items.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0), [items]);
  const currentVat = useMemo(() => vatOptions.find(r => r.id === vatId) ?? null, [vatOptions, vatId]);
  const vatRate = currentVat?.rate ?? 0;
  const taxAmount = useMemo(() => Math.round(subtotal * vatRate / 100), [subtotal, vatRate]);
  const total = subtotal + taxAmount;

  const setItem = (id: string, partial: Partial<LineItem>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...partial } : i));
  };

  const postPaymentForInvoice = (invId: string, mode: 'banque' | 'caisse') => {
    const inv = (settings.invoices ?? []).find(i => i.id === invId);
    if (!inv) return;
    const date = new Date().toISOString().slice(0,10);
    const isBank = mode === 'banque';
    const selectedBankId = bankAccountByInvoice[invId];
    const selectedBank = isBank ? bankAccounts.find(a => a.id === selectedBankId) : undefined;
    const bankOrCash = isBank
      ? { compte: selectedBank?.code || '512000', lib: selectedBank ? `${selectedBank.code} - ${selectedBank.name}` : 'Banque' }
      : { compte: '570000', lib: 'Caisse' };
    const lignes = [
      { id: `p-${invId}-1`, compteCode: bankOrCash.compte, libelle: `${bankOrCash.lib} - Règlement ${inv.number}`, debit: inv.total, credit: 0 },
      { id: `p-${invId}-2`, compteCode: '411000', libelle: `Clients - ${inv.number}`, debit: 0, credit: inv.total },
    ];
    addEntry({
      journalId: isBank ? 'J-BQ' : 'J-CAI',
      date,
      piece: inv.number,
      facture: inv.number,
      reference: `REG-${inv.number}`,
      libelle: `Règlement ${inv.number}`,
      lignes,
      id: undefined,
    });
  };

  const addItem = () => {
    setItems(prev => [...prev, { id: crypto.randomUUID?.() ?? String(Date.now()), description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSelectArticle = (lineId: string, articleId: string) => {
    const ar = (settings.articles ?? []).find(a => a.id === articleId);
    if (!ar) {
      setItem(lineId, { articleId: null });
      return;
    }
    setItem(lineId, { articleId, description: ar.name, unitPrice: ar.price });
    if (!vatId && ar.vatId) setVatId(ar.vatId);
  };

  const printableRef = useRef<HTMLDivElement>(null);

  const generateNumberIfEmpty = () => {
    if (invoiceNumber && invoiceNumber.trim()) return invoiceNumber.trim();
    const year = new Date(issueDate || new Date()).getFullYear();
    const prefix = `FAC-${year}-`;
    const existing = (settings.invoices ?? []).filter(inv => inv.number?.startsWith(prefix));
    const next = String(existing.length + 1).padStart(3, '0');
    return `${prefix}${next}`;
  };

  const postInvoiceToSalesJournal = (invId: string) => {
    const inv = (settings.invoices ?? []).find(i => i.id === invId);
    if (!inv) return;
    const date = inv.issueDate;
    const lignes = [
      { id: `l-${invId}-1`, compteCode: '411000', libelle: 'Clients', debit: inv.total, credit: 0 },
      { id: `l-${invId}-2`, compteCode: '701000', libelle: 'Ventes', debit: 0, credit: inv.subtotal },
      { id: `l-${invId}-3`, compteCode: '443100', libelle: 'TVA collectée', debit: 0, credit: inv.taxAmount },
    ];
    addEntry({
      journalId: 'J-VTE',
      date,
      piece: inv.number,
      facture: inv.number,
      reference: inv.number,
      libelle: `Facture ${inv.number}`,
      lignes,
      id: undefined,
    });
  };

  const handlePrint = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    const co = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Facture</title>
<style>
  body{font-family:ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial; padding:24px;}
  h1{font-size:20px;margin:0}
  .row{display:flex;justify-content:space-between;gap:16px}
  .mt{margin-top:16px}
  table{width:100%;border-collapse:collapse;margin-top:12px}
  th,td{border:1px solid #ddd;padding:8px;font-size:12px}
  th{text-align:left;background:#f7f7f7}
  .right{text-align:right}
</style>
</head>
<body>
<div class="row">
  <div>
    <div style="font-weight:700">${co?.raisonSociale ?? ''}</div>
    <div>${co?.k5?.adresse ?? ''}</div>
    <div>${co?.k5?.ville ?? ''} ${co?.k5?.pays ?? ''}</div>
    <div>${co?.k5?.telephone ?? ''} ${co?.k5?.email ?? ''}</div>
  </div>
  <div>
    <h1>FACTURE</h1>
    <div>Numéro: ${generateNumberIfEmpty()}</div>
    <div>Date: ${issueDate}</div>
    <div>Échéance: ${dueDate}</div>
  </div>
</div>
<div class="mt">
  <div style="font-weight:600">Client</div>
  <div>${client?.raisonSociale ?? ''}</div>
  <div>${client?.k5?.adresse ?? ''}</div>
  <div>${client?.k5?.ville ?? ''} ${client?.k5?.pays ?? ''}</div>
  <div>${client?.telephone ?? ''} ${client?.emailFacturation ?? ''}</div>
</div>
<table>
  <thead>
    <tr>
      <th>Description</th>
      <th>Quantité</th>
      <th>PU</th>
      <th>Total</th>
    </tr>
  </thead>
  <tbody>
    ${items.map(it => `
      <tr>
        <td>${(it.description||'').replace(/</g,'&lt;')}</td>
        <td class="right">${it.quantity}</td>
        <td class="right">${currency(it.unitPrice)}</td>
        <td class="right">${currency(it.quantity * it.unitPrice)}</td>
      </tr>
    `).join('')}
  </tbody>
</table>
<div class="mt" style="display:flex;justify-content:flex-end">
  <table style="width:auto">
    <tbody>
      <tr><td>Sous-total</td><td class="right">${currency(subtotal)}</td></tr>
      <tr><td>TVA (${(vatRate||0).toFixed(2)}%)</td><td class="right">${currency(taxAmount)}</td></tr>
      <tr><td style="font-weight:700">Total TTC</td><td class="right" style="font-weight:700">${currency(total)}</td></tr>
    </tbody>
  </table>
</div>
<div class="mt">${(notes||'').replace(/</g,'&lt;')}</div>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const canSave = !!client && items.length > 0 && items.every(i => i.description.trim().length > 0 && i.quantity > 0 && i.unitPrice >= 0) && !!currentVat;

  const saveInvoice = () => {
    if (!canSave || !client) return;
    const number = (invoiceNumber && invoiceNumber.trim()) ? invoiceNumber.trim() : generateNumberIfEmpty();
    const invId = addInvoice({
      number,
      companyId: settings.activeCompanyId ?? null,
      clientId: client.id,
      issueDate,
      dueDate,
      vatId: vatId || null,
      vatRate: vatRate || 0,
      items: items.map(it => ({ id: it.id, articleId: it.articleId ?? null, description: it.description, quantity: it.quantity, unitPrice: it.unitPrice })),
      subtotal,
      taxAmount,
      total,
      notes,
      status: 'draft',
    });
    setInvoiceNumber(number);
  };

  const printStoredInvoice = (invId: string) => {
    const inv = (settings.invoices ?? []).find(i => i.id === invId);
    if (!inv) return;
    const co = settings.companies.find(c => c.id === inv.companyId) ?? null;
    const cli = (settings.clients ?? []).find(c => c.id === inv.clientId) ?? null;
    const html = `<!doctype html>
<html><head><meta charset="utf-8" /><title>Facture</title>
<style>body{font-family:ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial; padding:24px;}h1{font-size:20px;margin:0}.row{display:flex;justify-content:space-between;gap:16px}.mt{margin-top:16px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #ddd;padding:8px;font-size:12px}th{text-align:left;background:#f7f7f7}.right{text-align:right}</style></head>
<body>
<div class="row">
  <div>
    <div style="font-weight:700">${co?.raisonSociale ?? ''}</div>
    <div>${co?.k5?.adresse ?? ''}</div>
    <div>${co?.k5?.ville ?? ''} ${co?.k5?.pays ?? ''}</div>
    <div>${co?.k5?.telephone ?? ''} ${co?.k5?.email ?? ''}</div>
  </div>
  <div>
    <h1>FACTURE</h1>
    <div>Numéro: ${inv.number}</div>
    <div>Date: ${inv.issueDate}</div>
    <div>Échéance: ${inv.dueDate}</div>
  </div>
</div>
<div class="mt">
  <div style="font-weight:600">Client</div>
  <div>${cli?.raisonSociale ?? ''}</div>
  <div>${cli?.k5?.adresse ?? ''}</div>
  <div>${cli?.k5?.ville ?? ''} ${cli?.k5?.pays ?? ''}</div>
  <div>${cli?.telephone ?? ''} ${cli?.emailFacturation ?? ''}</div>
</div>
<table>
  <thead><tr><th>Description</th><th>Quantité</th><th>PU</th><th>Total</th></tr></thead>
  <tbody>
    ${inv.items.map(it => `
      <tr>
        <td>${(it.description||'').replace(/</g,'&lt;')}</td>
        <td class="right">${it.quantity}</td>
        <td class="right">${currency(it.unitPrice)}</td>
        <td class="right">${currency(it.quantity * it.unitPrice)}</td>
      </tr>
    `).join('')}
  </tbody>
</table>
<div class="mt" style="display:flex;justify-content:flex-end">
  <table style="width:auto"><tbody>
    <tr><td>Sous-total</td><td class="right">${currency(inv.subtotal)}</td></tr>
    <tr><td>TVA (${(inv.vatRate||0).toFixed(2)}%)</td><td class="right">${currency(inv.taxAmount)}</td></tr>
    <tr><td style="font-weight:700">Total TTC</td><td class="right" style="font-weight:700">${currency(inv.total)}</td></tr>
  </tbody></table>
</div>
<div class="mt">${(inv.notes||'').replace(/</g,'&lt;')}</div>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Facturation</h1>
      <p className="text-sm text-muted-foreground">Sélectionnez un client pour autoremplir la facture. Choisissez un article pour préremplir la ligne.</p>

      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Client</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner un client" />
              </SelectTrigger>
              <SelectContent>
                {(settings.clients ?? []).map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.raisonSociale}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Numéro</Label>
            <Input value={invoiceNumber} onChange={(e)=>setInvoiceNumber(e.target.value)} placeholder="Auto si vide" />
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" value={issueDate} onChange={(e)=>setIssueDate(e.target.value)} />
          </div>
          <div>
            <Label>Échéance</Label>
            <Input type="date" value={dueDate} onChange={(e)=>setDueDate(e.target.value)} />
          </div>
          <div>
            <Label>TVA</Label>
            <Select value={vatId} onValueChange={setVatId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner un taux" />
              </SelectTrigger>
              <SelectContent>
                {vatOptions.map(r => (
                  <SelectItem key={r.id} value={r.id}>{r.name} ({r.rate}%)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="grid grid-cols-12 gap-2 font-medium text-sm text-muted-foreground">
            <div className="col-span-4">Article</div>
            <div className="col-span-4">Description</div>
            <div className="col-span-2 text-right">Quantité</div>
            <div className="col-span-2 text-right">PU</div>
          </div>
          {items.map(it => (
            <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4">
                <Select value={it.articleId ?? ''} onValueChange={(v)=>handleSelectArticle(it.id, v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir un article" />
                  </SelectTrigger>
                  <SelectContent>
                    {(settings.articles ?? []).map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.code ? `${a.code} - `: ''}{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-4">
                <Input value={it.description} onChange={(e)=>setItem(it.id, { description: e.target.value })} placeholder="Désignation" />
              </div>
              <div className="col-span-2">
                <Input type="number" min={0} value={it.quantity} onChange={(e)=>setItem(it.id, { quantity: Number(e.target.value) })} className="text-right" />
              </div>
              <div className="col-span-2">
                <Input type="number" min={0} value={it.unitPrice} onChange={(e)=>setItem(it.id, { unitPrice: Number(e.target.value) })} className="text-right" />
              </div>
              <div className="col-span-12 flex justify-between">
                <div className="text-sm text-muted-foreground">Ligne: {currency(it.quantity * it.unitPrice)}</div>
                <Button variant="ghost" size="sm" onClick={()=>removeItem(it.id)}>Supprimer</Button>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addItem}>Ajouter une ligne</Button>
        </div>

        <Separator />

        <div className="flex flex-col md:flex-row gap-4 md:items-end md:justify-between">
          <div className="flex-1">
            <Label>Notes</Label>
            <Input value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Notes additionnelles" />
          </div>
          <div className="w-full md:w-80 space-y-2">
            <div className="flex justify-between">
              <span>Sous-total</span>
              <span className="font-medium">{currency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>TVA ({(vatRate||0).toFixed(2)}%)</span>
              <span className="font-medium">{currency(taxAmount)}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{currency(total)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline">Annuler</Button>
          <Button disabled={!canSave} onClick={saveInvoice}>Enregistrer</Button>
          <Button variant="outline" onClick={handlePrint}>Imprimer</Button>
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">Factures sauvegardées</h2>
        <div className="space-y-2">
          {(settings.invoices ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">Aucune facture enregistrée.</p>
          )}
          {(settings.invoices ?? []).map(inv => {
            const cli = (settings.clients ?? []).find(c => c.id === inv.clientId);
            return (
              <div key={inv.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border rounded-md p-3">
                <div className="flex items-center gap-3">
                  <div className="text-sm"><span className="font-medium">{inv.number}</span> • {cli?.raisonSociale ?? inv.clientId}</div>
                  <div className="text-xs text-muted-foreground">{inv.issueDate} → {inv.dueDate}</div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm font-semibold">{currency(inv.total)}</div>
                  <Button variant="ghost" size="sm" onClick={()=>{ updateInvoice(inv.id, { status: 'sent' }); postInvoiceToSalesJournal(inv.id); }}>Envoyer</Button>
                  <Select value={paymentModeByInvoice[inv.id] ?? 'banque'} onValueChange={(v)=>setPaymentModeByInvoice(prev => ({ ...prev, [inv.id]: (v as any) }))}>
                    <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="banque">Banque</SelectItem>
                      <SelectItem value="caisse">Caisse</SelectItem>
                    </SelectContent>
                  </Select>
                  {(paymentModeByInvoice[inv.id] ?? 'banque') === 'banque' && (
                    <Select value={bankAccountByInvoice[inv.id] ?? lastBankAccountId ?? ''} onValueChange={(v)=>{
                      setBankAccountByInvoice(prev => ({ ...prev, [inv.id]: v }));
                      setLastBankAccountId(v);
                      try { localStorage.setItem(lastBankKey, v); } catch {}
                    }}>
                      <SelectTrigger className="w-[220px]"><SelectValue placeholder="Compte bancaire (512*)" /></SelectTrigger>
                      <SelectContent>
                        {bankAccounts.map(a => (
                          <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <Button variant="ghost" size="sm" onClick={()=>{ 
                    const mode = paymentModeByInvoice[inv.id] ?? 'banque'; 
                    if(mode==='banque'){
                      const chosen = bankAccountByInvoice[inv.id] ?? lastBankAccountId;
                      if(!chosen){
                        typeof window !== 'undefined' && window.alert('Veuillez sélectionner un compte bancaire (512*)');
                        return;
                      }
                      if(!bankAccountByInvoice[inv.id] && lastBankAccountId){
                        setBankAccountByInvoice(prev=>({ ...prev, [inv.id]: lastBankAccountId }));
                      }
                    }
                    postPaymentForInvoice(inv.id, mode); 
                    updateInvoice(inv.id, { status: 'paid' }); 
                  }}>Marquer payée</Button>
                  <Button variant="outline" size="sm" onClick={()=>printStoredInvoice(inv.id)}>Imprimer</Button>
                  <Button variant="destructive" size="sm" onClick={()=>removeInvoice(inv.id)}>Supprimer</Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default InvoicePage;
