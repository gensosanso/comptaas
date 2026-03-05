import React, { useMemo, useState } from 'react';
import { useTiers } from '@/lib/tiers/context';
import type { Tier, PaymentTerm, PaymentMode } from '@/lib/tiers/types';
import { paymentTermToDays } from '@/lib/tiers/types';
import { useAccounts } from '@/lib/accounts/context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

const TiersManager: React.FC = () => {
  const { tiers, addTier, updateTier, removeTier } = useTiers();
  const { accounts } = useAccounts();

  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Tier | null>(null);
  const [draft, setDraft] = useState<Partial<Tier>>({
    numeroCompte: '',
    intitule: '',
    type: 'client',
    compteCollectifId: undefined,
    k5: { adresse: '', ville: '', pays: 'Cameroun' } as any,
    contacts: [],
    banques: [],
    conditionsReglement: { delai: 'sous_quinzaine', mode: 'virement', rappelDelai: true },
    actif: true,
  });

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return tiers.filter(t =>
      t.numeroCompte.toLowerCase().includes(term) ||
      t.intitule.toLowerCase().includes(term)
    );
  }, [tiers, search]);

  const resetForm = () => {
    setEditing(null);
    setDraft({
      numeroCompte: '',
      intitule: '',
      type: 'client',
      compteCollectifId: undefined,
      k5: { adresse: '', ville: '', pays: 'Cameroun' } as any,
      contacts: [],
      banques: [],
      conditionsReglement: { delai: 'sous_quinzaine', mode: 'virement', rappelDelai: true },
      actif: true,
    });
    setIsOpen(false);
  };

  const handleSave = () => {
    if (!draft.numeroCompte || !draft.intitule || !draft.type) return;
    if (editing) {
      updateTier(editing.id, draft as Partial<Tier>);
    } else {
      addTier(draft as Omit<Tier, 'id'>);
    }
    resetForm();
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Tiers</CardTitle>
              <CardDescription>Clients, Fournisseurs, Salariés et Autres. Gestion des coordonnées (K5), comptes collectifs, et conditions de règlement.</CardDescription>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditing(null); setIsOpen(true); }}> <Plus className="h-4 w-4 mr-2"/> Nouveau</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editing ? 'Modifier le tiers' : 'Nouveau tiers'}</DialogTitle>
                  <DialogDescription>Renseignez les informations d’identification et de règlement.</DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                  <div>
                    <Label>Numéro du compte</Label>
                    <Input value={draft.numeroCompte ?? ''} onChange={(e)=>setDraft({ ...draft, numeroCompte: e.target.value })} placeholder="Ex: 4110001" />
                  </div>
                  <div>
                    <Label>Intitulé</Label>
                    <Input value={draft.intitule ?? ''} onChange={(e)=>setDraft({ ...draft, intitule: e.target.value })} placeholder="Nom du tiers" />
                  </div>
                  <div>
                    <Label>Type</Label>
                    <Select value={(draft.type as any) ?? 'client'} onValueChange={(v)=>setDraft({ ...draft, type: v as any })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="client">Client</SelectItem>
                        <SelectItem value="fournisseur">Fournisseur</SelectItem>
                        <SelectItem value="salarié">Salarié</SelectItem>
                        <SelectItem value="autre">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Compte collectif</Label>
                    <Select value={draft.compteCollectifId ?? ''} onValueChange={(v)=>setDraft({ ...draft, compteCollectifId: v })}>
                      <SelectTrigger className="w-full"><SelectValue placeholder="Sélectionner"/></SelectTrigger>
                      <SelectContent>
                        {accounts.map(a => (
                          <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Adresse</Label>
                    <Input value={draft.k5?.adresse ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, adresse: e.target.value } as any })} />
                    <Label>Complément</Label>
                    <Input value={draft.k5?.complement ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, complement: e.target.value } as any })} />
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label>Code postal</Label>
                        <Input value={draft.k5?.codePostal ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, codePostal: e.target.value } as any })} />
                      </div>
                      <div>
                        <Label>Ville</Label>
                        <Input value={draft.k5?.ville ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, ville: e.target.value } as any })} />
                      </div>
                      <div>
                        <Label>Pays</Label>
                        <Input value={draft.k5?.pays ?? 'Cameroun'} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, pays: e.target.value } as any })} />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label>Région</Label>
                        <Input value={draft.k5?.region ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, region: e.target.value } as any })} />
                      </div>
                      <div>
                        <Label>Téléphone</Label>
                        <Input value={draft.k5?.telephone ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, telephone: e.target.value } as any })} />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input type="email" value={draft.k5?.email ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, email: e.target.value } as any })} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Identifiant fiscal</Label>
                    <Input value={draft.k5?.identifiantFiscal ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, identifiantFiscal: e.target.value } as any })} />
                    <Label>Site web</Label>
                    <Input value={draft.k5?.siteWeb ?? ''} onChange={(e)=>setDraft({ ...draft, k5: { ...draft.k5, siteWeb: e.target.value } as any })} />
                    <Separator />
                    <Label>Conditions de règlement</Label>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label>Délai</Label>
                        <Select value={draft.conditionsReglement?.delai ?? 'sous_quinzaine'} onValueChange={(v)=>setDraft({ ...draft, conditionsReglement: { ...(draft.conditionsReglement||{}), delai: v as PaymentTerm } as any })}>
                          <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="sous_quinzaine">Sous quinzaine (15j)</SelectItem>
                            <SelectItem value="apres_1_mois">Après 1 mois (30j)</SelectItem>
                            <SelectItem value="apres_2_mois">Après 2 mois (60j)</SelectItem>
                            <SelectItem value="custom_jours">Personnalisé (jours)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Mode</Label>
                        <Select value={draft.conditionsReglement?.mode ?? 'virement'} onValueChange={(v)=>setDraft({ ...draft, conditionsReglement: { ...(draft.conditionsReglement||{}), mode: v as PaymentMode } as any })}>
                          <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="especes">Espèces</SelectItem>
                            <SelectItem value="cheque">Chèque</SelectItem>
                            <SelectItem value="virement">Virement</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Rappel délai</Label>
                        <div className="flex items-center h-10"><Switch checked={draft.conditionsReglement?.rappelDelai ?? true} onCheckedChange={(v)=>setDraft({ ...draft, conditionsReglement: { ...(draft.conditionsReglement||{}), rappelDelai: v } as any })} /></div>
                      </div>
                    </div>
                    {draft.conditionsReglement?.delai === 'custom_jours' && (
                      <div>
                        <Label>Jours personnalisés</Label>
                        <Input type="number" min={0} value={draft.conditionsReglement?.customJours ?? 0} onChange={(e)=>setDraft({ ...draft, conditionsReglement: { ...(draft.conditionsReglement||{}), customJours: Number(e.target.value) } as any })} />
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">Échéance indicative: {paymentTermToDays(draft.conditionsReglement?.delai || 'sous_quinzaine', draft.conditionsReglement?.customJours)} jours</div>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleSave} disabled={!draft.numeroCompte || !draft.intitule}>Enregistrer</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input className="pl-10" placeholder="Rechercher (n° compte, intitulé)" value={search} onChange={(e)=>setSearch(e.target.value)} />
            </div>
          </div>
          <div className="border rounded-md divide-y">
            {filtered.map(t => (
              <div key={t.id} className="p-3 flex items-center gap-3">
                <div className="flex-1">
                  <div className="font-medium">{t.numeroCompte} — {t.intitule}</div>
                  <div className="text-sm text-muted-foreground">{t.type} {t.compteCollectifId ? '• compte collectif défini' : ''} {t.actif ? '• actif' : '• inactif'}</div>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setEditing(t); setDraft(t); setIsOpen(true); }}><Edit className="h-4 w-4 mr-1"/>Éditer</Button>
                <Button size="sm" variant="destructive" onClick={() => removeTier(t.id)}><Trash2 className="h-4 w-4 mr-1"/>Supprimer</Button>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-6 text-center text-sm text-muted-foreground">Aucun tiers. Cliquez sur "Nouveau" pour en créer.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TiersManager;
