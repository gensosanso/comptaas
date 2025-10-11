import React, { useMemo, useState } from 'react';
import { useSettings } from '@/lib/settings/context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

const currency = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(n);

const InvoiceForm: React.FC = () => {
  const { settings } = useSettings();

  const activeRates = useMemo(() => settings.vatRates.filter(r => r.active), [settings.vatRates]);
  const zeroRateId = activeRates.find(r => r.rate === 0)?.id ?? null;

  const vatOptions = useMemo(() => {
    // Respect "allowNoTax": si false, on enlève 0%
    return activeRates.filter(r => settings.allowNoTax ? true : r.rate !== 0);
  }, [activeRates, settings.allowNoTax]);

  const defaultVat = useMemo(() => {
    const byId = vatOptions.find(r => r.id === settings.defaultVatId);
    return byId ?? vatOptions[0] ?? null;
  }, [vatOptions, settings.defaultVatId]);

  const [customer, setCustomer] = useState('Client Démo');
  const [vatId, setVatId] = useState<string>(defaultVat?.id ?? zeroRateId ?? '');
  const [items, setItems] = useState<LineItem[]>([
    { id: crypto.randomUUID?.() ?? '1', description: 'Prestation', quantity: 1, unitPrice: 10000 },
  ]);

  const subtotal = useMemo(() => items.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0), [items]);
  const currentVat = useMemo(() => vatOptions.find(r => r.id === vatId) ?? null, [vatOptions, vatId]);
  const vatRate = currentVat?.rate ?? 0;
  const taxAmount = useMemo(() => Math.round(subtotal * vatRate / 100), [subtotal, vatRate]);
  const total = subtotal + taxAmount;

  const updateItem = (id: string, partial: Partial<LineItem>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...partial } : i));
  };

  const addItem = () => {
    setItems(prev => [...prev, { id: crypto.randomUUID?.() ?? String(Date.now()), description: '', quantity: 1, unitPrice: 0 }]);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const canSave = items.length > 0 && items.every(i => i.description.trim().length > 0 && i.quantity > 0 && i.unitPrice >= 0) && !!currentVat;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Nouvelle facture</h1>
      <p className="text-sm text-muted-foreground">Choisissez 0% (exonéré) ou 19,25% selon les paramètres TVA.</p>

      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="customer">Client</Label>
            <Input id="customer" value={customer} onChange={(e) => setCustomer(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="vat">Taux de TVA</Label>
            <Select value={vatId} onValueChange={setVatId}>
              <SelectTrigger id="vat" className="w-full">
                <SelectValue placeholder="Sélectionner un taux" />
              </SelectTrigger>
              <SelectContent>
                {vatOptions.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name} ({r.rate}%)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="grid grid-cols-12 gap-2 font-medium text-sm text-muted-foreground">
            <div className="col-span-6">Description</div>
            <div className="col-span-2 text-right">Quantité</div>
            <div className="col-span-2 text-right">PU</div>
            <div className="col-span-2 text-right">Montant</div>
          </div>
          {items.map((it) => (
            <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-6">
                <Input placeholder="Désignation" value={it.description} onChange={(e) => updateItem(it.id, { description: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Input type="number" min={0} value={it.quantity} onChange={(e) => updateItem(it.id, { quantity: Number(e.target.value) })} className="text-right" />
              </div>
              <div className="col-span-2">
                <Input type="number" min={0} value={it.unitPrice} onChange={(e) => updateItem(it.id, { unitPrice: Number(e.target.value) })} className="text-right" />
              </div>
              <div className="col-span-2 text-right">
                {currency(it.quantity * it.unitPrice)}
              </div>
              <div className="col-span-12">
                <Button variant="ghost" size="sm" onClick={() => removeItem(it.id)}>Supprimer</Button>
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addItem}>Ajouter une ligne</Button>
        </div>

        <Separator />

        <div className="flex flex-col items-end gap-1">
          <div className="flex justify-between w-full md:w-1/2">
            <span className="text-sm text-muted-foreground">Sous-total</span>
            <span className="font-medium">{currency(subtotal)}</span>
          </div>
          <div className="flex justify-between w-full md:w-1/2">
            <span className="text-sm text-muted-foreground">TVA ({vatRate.toFixed(2)}%)</span>
            <span className="font-medium">{currency(taxAmount)}</span>
          </div>
          <div className="flex justify-between w-full md:w-1/2 text-lg">
            <span className="font-semibold">Total TTC</span>
            <span className="font-semibold">{currency(total)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline">Annuler</Button>
          <Button disabled={!canSave}>Enregistrer</Button>
        </div>
      </Card>
    </div>
  );
};

export default InvoiceForm;
