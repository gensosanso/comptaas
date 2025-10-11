import React, { useMemo, useState } from 'react';
import { useSettings } from '@/lib/settings/context';
import type { TaxRate } from '@/lib/settings/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

const SettingsPage: React.FC = () => {
  const { settings, addVatRate, updateVatRate, removeVatRate, setDefaultVat, setAllowNoTax } = useSettings();

  const [newName, setNewName] = useState('');
  const [newRate, setNewRate] = useState<string>('');

  const sortedRates = useMemo(() => {
    return [...settings.vatRates].sort((a, b) => a.rate - b.rate);
  }, [settings.vatRates]);

  const handleAdd = () => {
    const rateNum = Number(newRate);
    if (!newName.trim()) return;
    if (!Number.isFinite(rateNum) || rateNum < 0 || rateNum > 100) return;
    addVatRate({ name: newName.trim(), rate: rateNum, active: true });
    setNewName('');
    setNewRate('');
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Paramètres</h1>
      <p className="text-sm text-muted-foreground">Configuration de la TVA utilisée dans toute l'application (ex: 0% ou 19,25% au Cameroun).</p>

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">TVA – Taux disponibles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <Label htmlFor="vatName">Nom du taux</Label>
            <Input id="vatName" placeholder="Ex: TVA Cameroun 19,25%" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="vatRate">Taux (%)</Label>
            <Input id="vatRate" type="number" step="0.01" min={0} max={100} placeholder="19.25" value={newRate} onChange={(e) => setNewRate(e.target.value)} />
          </div>
          <div>
            <Button onClick={handleAdd} className="w-full">Ajouter le taux</Button>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          {sortedRates.map((r) => (
            <div key={r.id} className="flex items-center gap-3 p-3 border rounded-md">
              <div className="flex-1">
                <div className="font-medium">{r.name}</div>
                <div className="text-sm text-muted-foreground">{r.rate.toFixed(2)}%</div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={r.active} onCheckedChange={(checked) => updateVatRate(r.id, { active: checked })} />
                <Button variant="outline" size="sm" onClick={() => updateVatRate(r.id, { name: r.name + '' })}>Éditer</Button>
                <Button variant="destructive" size="sm" onClick={() => removeVatRate(r.id)}>Supprimer</Button>
              </div>
            </div>
          ))}
          {sortedRates.length === 0 && (
            <p className="text-sm text-muted-foreground">Aucun taux défini. Ajoutez au moins un taux.</p>
          )}
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">Paramètres par défaut</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <Label>Taux TVA par défaut</Label>
            <Select value={settings.defaultVatId ?? ''} onValueChange={(v) => setDefaultVat(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir un taux par défaut" />
              </SelectTrigger>
              <SelectContent>
                {sortedRates.filter(r=>r.active).map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name} ({r.rate}%)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between border rounded-md p-3">
            <div>
              <Label>Autoriser "Sans taxe" (0%)</Label>
              <p className="text-sm text-muted-foreground">Permet d'enregistrer une facture sans TVA.</p>
            </div>
            <Switch checked={settings.allowNoTax} onCheckedChange={setAllowNoTax} />
          </div>
        </div>
      </Card>

      <Card className="p-4 space-y-2">
        <h2 className="text-lg font-semibold">Utilisation dans l'application</h2>
        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
          <li>Les formulaires de facturation peuvent proposer 0% (exonéré) ou 19,25% conformément aux paramètres.</li>
          <li>Les rapports et calculs de TVA utilisent le taux sélectionné sur chaque document.</li>
          <li>Vous pouvez désactiver temporairement un taux sans le supprimer.</li>
        </ul>
      </Card>
    </div>
  );
};

export default SettingsPage;
