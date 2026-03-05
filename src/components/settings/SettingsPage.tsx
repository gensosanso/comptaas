import React, { useMemo, useState } from 'react';
import { useSettings } from '@/lib/settings/context';
import type { TaxRate, Company, K5 } from '@/lib/settings/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useAccounts } from '@/lib/accounts/context';

const SettingsPage: React.FC = () => {
  const { settings, addVatRate, updateVatRate, removeVatRate, setDefaultVat, setAllowNoTax, addCompany, updateCompany, removeCompany, setActiveCompany, addClient, updateClient, removeClient, addArticle, updateArticle, removeArticle } = useSettings();
  const { accounts } = useAccounts();

  const [newName, setNewName] = useState('');
  const [newRate, setNewRate] = useState<string>('');
  const [newSense, setNewSense] = useState<'collectee'|'deductible'>('collectee');
  const [newCode, setNewCode] = useState<string>('');
  const [newType, setNewType] = useState<'debit'|'encaissement'>('debit');
  const [newVatAccountId, setNewVatAccountId] = useState<string>('');
  const [newPrecompte, setNewPrecompte] = useState<boolean>(false);

  // Société state (édition de la société active)
  const activeCompany = useMemo(() => settings.companies.find(c => c.id === settings.activeCompanyId) ?? null, [settings.companies, settings.activeCompanyId]);
  const [companyDraft, setCompanyDraft] = useState<Partial<Company>>(() => activeCompany ?? {});

  const sortedRates = useMemo(() => {
    return [...settings.vatRates].sort((a, b) => a.rate - b.rate);
  }, [settings.vatRates]);

  const handleAdd = () => {
    const rateNum = Number(newRate);
    if (!newName.trim()) return;
    if (!Number.isFinite(rateNum) || rateNum < 0 || rateNum > 100) return;
    addVatRate({ name: newName.trim(), rate: rateNum, active: true, sense: newSense, code: newCode || undefined, accountId: newVatAccountId || undefined, type: newType, precompteAchat: newPrecompte });
    setNewName('');
    setNewRate('');
    setNewSense('collectee');
    setNewCode('');
    setNewType('debit');
    setNewVatAccountId('');
    setNewPrecompte(false);
  };

  const handleCompanySelect = (id: string) => {
    setActiveCompany(id);
    const co = settings.companies.find(c => c.id === id) ?? null;
    setCompanyDraft(co ?? {});
  };

  const handleAddCompany = () => {
    const baseK5: K5 = {
      adresse: companyDraft.k5?.adresse || '',
      ville: companyDraft.k5?.ville || '',
      pays: companyDraft.k5?.pays || 'Cameroun',
      complement: companyDraft.k5?.complement,
      codePostal: companyDraft.k5?.codePostal,
      region: companyDraft.k5?.region,
      telephone: companyDraft.k5?.telephone,
      email: companyDraft.k5?.email,
      siteWeb: companyDraft.k5?.siteWeb,
      identifiantFiscal: companyDraft.k5?.identifiantFiscal,
    };
    const newId = addCompany({
      raisonSociale: companyDraft.raisonSociale || 'Nouvelle société',
      activite: companyDraft.activite || '',
      formeJuridique: companyDraft.formeJuridique || '',
      capital: companyDraft.capital || 0,
      k5: baseK5,
      contacts: [],
      reportANouveaux: {},
    });
    setActiveCompany(newId);
    setCompanyInfo('Société dupliquée. La copie est active.');
    setTimeout(() => setCompanyInfo(''), 3000);
  };

  const handleRemoveCompany = (id: string) => {
    const ok = typeof window !== 'undefined' ? window.confirm('Confirmer la suppression de cette société ? Cette action est irréversible.') : true;
    if (!ok) return;
    removeCompany(id);
    setCompanyInfo('Société supprimée.');
    setTimeout(() => setCompanyInfo(''), 3000);
  };

  const [companyError, setCompanyError] = useState<string>('');
  const [companyWarn, setCompanyWarn] = useState<string>('');
  const [companyInfo, setCompanyInfo] = useState<string>('');

  const validateCompany = (draft: Partial<Company>) => {
    if (!draft.raisonSociale || !draft.raisonSociale.trim()) return 'La raison sociale est requise.';
    if (!draft.k5 || !draft.k5.adresse?.trim()) return "L'adresse est requise.";
    if (!draft.k5.ville?.trim()) return 'La ville est requise.';
    if (!draft.k5.pays?.trim()) return 'Le pays est requis.';
    return '';
  };

  const validateContact = (ct: any): string => {
    if (!ct) return '';
    if (!ct.nom || !ct.nom.trim()) return 'Le nom du contact est requis.';
    if (!ct.prenom || !ct.prenom.trim()) return 'Le prénom du contact est requis.';
    const email = ct.k5?.email as string | undefined;
    if (email && !/^([^\s@]+)@([^\s@]+)\.[^\s@]+$/.test(email)) return 'Email de contact invalide.';
    const tel = ct.k5?.telephone as string | undefined;
    if (tel && !/^[0-9+()\.\s-]{6,20}$/.test(tel)) return 'Téléphone de contact invalide.';
    return '';
  };

  const handleSaveCompany = () => {
    if (!activeCompany) return;
    const k5: K5 = {
      adresse: companyDraft.k5?.adresse || '',
      ville: companyDraft.k5?.ville || '',
      pays: companyDraft.k5?.pays || 'Cameroun',
      complement: companyDraft.k5?.complement,
      codePostal: companyDraft.k5?.codePostal,
      region: companyDraft.k5?.region,
      telephone: companyDraft.k5?.telephone,
      email: companyDraft.k5?.email,
      siteWeb: companyDraft.k5?.siteWeb,
      identifiantFiscal: companyDraft.k5?.identifiantFiscal,
    };
    const err = validateCompany({ ...companyDraft, k5 });
    if (err) { setCompanyError(err); return; }
    // Validation basique des contacts
    for (const ct of companyDraft.contacts || []) {
      const e = validateContact(ct);
      if (e) { setCompanyError(e); return; }
    }
    setCompanyError('');
    // Alerte douce si aucun compte de RAN n'est renseigné
    const noRan = !companyDraft.reportANouveaux?.compteOuvertureId
      && !companyDraft.reportANouveaux?.compteBeneficeId
      && !companyDraft.reportANouveaux?.comptePerteId;
    setCompanyWarn(noRan ? 'Aucun compte de report à nouveaux n\'est renseigné (ouverture/bénéfice/perte). Vous pourrez le compléter plus tard.' : '');
    updateCompany(activeCompany.id, {
      raisonSociale: companyDraft.raisonSociale || activeCompany.raisonSociale,
      activite: companyDraft.activite ?? activeCompany.activite,
      formeJuridique: companyDraft.formeJuridique ?? activeCompany.formeJuridique,
      capital: companyDraft.capital ?? activeCompany.capital,
      k5,
      contacts: companyDraft.contacts ?? activeCompany.contacts,
      reportANouveaux: {
        compteOuvertureId: companyDraft.reportANouveaux?.compteOuvertureId,
        compteBeneficeId: companyDraft.reportANouveaux?.compteBeneficeId,
        comptePerteId: companyDraft.reportANouveaux?.comptePerteId,
      },
    });
    setCompanyInfo('Société enregistrée avec succès.');
    setTimeout(() => setCompanyInfo(''), 3000);
  };

  const handleDuplicateCompany = () => {
    if (!activeCompany) return;
    const src = activeCompany;
    const newId = addCompany({
      raisonSociale: (src.raisonSociale || 'Société') + ' (copie)',
      activite: src.activite || '',
      formeJuridique: src.formeJuridique || '',
      capital: src.capital || 0,
      k5: { ...src.k5 },
      contacts: (src.contacts || []).map(c => ({
        id: (crypto as any).randomUUID?.() ?? `ct-${Date.now()}-${Math.random()}`,
        civilite: c.civilite,
        nom: c.nom,
        prenom: c.prenom,
        service: c.service,
        fonction: c.fonction,
        k5: {
          adresse: c.k5?.adresse || '',
          complement: c.k5?.complement,
          codePostal: c.k5?.codePostal,
          ville: c.k5?.ville || '',
          pays: c.k5?.pays || 'Cameroun',
          region: c.k5?.region,
          telephone: c.k5?.telephone,
          email: c.k5?.email,
          siteWeb: c.k5?.siteWeb,
          identifiantFiscal: c.k5?.identifiantFiscal,
        },
      })),
      reportANouveaux: { ...(src.reportANouveaux || {}) },
    });
    setActiveCompany(newId);
  };

  const handlePrefillRAN = () => {
    // Pré-remplir avec codes OHADA usuels
    const codeOuverture = '120000';
    const codeBenefice = '119000';
    const codePerte = '129000';
    const aOuverture = accounts.find(a => a.code === codeOuverture);
    const aBenefice = accounts.find(a => a.code === codeBenefice);
    const aPerte = accounts.find(a => a.code === codePerte);
    setCompanyDraft({
      ...companyDraft,
      reportANouveaux: {
        ...(companyDraft.reportANouveaux || {}),
        compteOuvertureId: aOuverture?.id || companyDraft.reportANouveaux?.compteOuvertureId,
        compteBeneficeId: aBenefice?.id || companyDraft.reportANouveaux?.compteBeneficeId,
        comptePerteId: aPerte?.id || companyDraft.reportANouveaux?.comptePerteId,
      }
    });
    setCompanyInfo('Comptes RAN pré-remplis (OHADA) – vérifiez et enregistrez.');
    setTimeout(() => setCompanyInfo(''), 3000);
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label>Sens</Label>
            <Select value={newSense} onValueChange={(v) => setNewSense(v as any)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="collectee">TVA collectée (+)</SelectItem>
                <SelectItem value="deductible">TVA déductible (-)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Code TVA</Label>
            <Input placeholder="Code libre" value={newCode} onChange={(e)=>setNewCode(e.target.value)} />
          </div>
          <div>
            <Label>Type</Label>
            <Select value={newType} onValueChange={(v) => setNewType(v as any)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="debit">TVA au débit</SelectItem>
                <SelectItem value="encaissement">TVA sur encaissement</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Compte correspondant</Label>
            <Select value={newVatAccountId} onValueChange={setNewVatAccountId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir un compte" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map(a => (
                  <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-4 flex items-center justify-between border rounded-md p-3">
            <div>
              <Label>Précompte sur achat</Label>
              <p className="text-sm text-muted-foreground">Marquer ce taux comme soumis à un précompte à l'achat.</p>
            </div>
            <Switch checked={newPrecompte} onCheckedChange={setNewPrecompte} />
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          {sortedRates.map((r) => (
            <div key={r.id} className="flex items-center gap-3 p-3 border rounded-md">
              <div className="flex-1">
                <div className="font-medium">{r.name}</div>
                <div className="text-sm text-muted-foreground">{r.rate.toFixed(2)}% {r.sense ? `• ${r.sense === 'collectee' ? 'collectée' : 'déductible'}` : ''} {r.type ? `• ${r.type}` : ''} {r.code ? `• ${r.code}` : ''}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Actif</span>
                  <Switch checked={r.active} onCheckedChange={(checked) => updateVatRate(r.id, { active: checked })} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Précompte</span>
                  <Switch checked={!!r.precompteAchat} onCheckedChange={(checked) => updateVatRate(r.id, { precompteAchat: checked })} />
                </div>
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

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">Société</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <Label>Société active</Label>
            <Select value={settings.activeCompanyId ?? ''} onValueChange={handleCompanySelect}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sélectionner une société" />
              </SelectTrigger>
              <SelectContent>
                {settings.companies.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.raisonSociale}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Button className="w-full" variant="outline" onClick={handleAddCompany}>Ajouter une société</Button>
          </div>
          {activeCompany && (
            <div>
              <div className="flex gap-2">
                <Button className="flex-1" variant="outline" onClick={handleDuplicateCompany}>Dupliquer</Button>
                <Button className="flex-1" variant="destructive" onClick={() => removeCompany(activeCompany.id)}>Supprimer</Button>
              </div>
            </div>
          )}
        </div>

        {activeCompany && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label>Raison sociale</Label>
              <Input value={companyDraft.raisonSociale ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, raisonSociale: e.target.value })} />
              <Label>Activité</Label>
              <Input value={companyDraft.activite ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, activite: e.target.value })} />
              <Label>Forme juridique</Label>
              <Input value={companyDraft.formeJuridique ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, formeJuridique: e.target.value })} />
              <Label>Capital</Label>
              <Input type="number" value={companyDraft.capital ?? 0} onChange={(e)=>setCompanyDraft({ ...companyDraft, capital: Number(e.target.value) })} />
              {companyError && <div className="text-sm text-red-600">{companyError}</div>}
            </div>
            <div className="space-y-3">
              <Label>Adresse</Label>
              <Input value={companyDraft.k5?.adresse ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, adresse: e.target.value } as any })} />
              <Label>Complément</Label>
              <Input value={companyDraft.k5?.complement ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, complement: e.target.value } as any })} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label>Code postal</Label>
                  <Input value={companyDraft.k5?.codePostal ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, codePostal: e.target.value } as any })} />
                </div>
                <div>
                  <Label>Ville</Label>
                  <Input value={companyDraft.k5?.ville ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, ville: e.target.value } as any })} />
                </div>
                <div>
                  <Label>Pays</Label>
                  <Input value={companyDraft.k5?.pays ?? 'Cameroun'} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, pays: e.target.value } as any })} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label>Région</Label>
                  <Input value={companyDraft.k5?.region ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, region: e.target.value } as any })} />
                </div>
                <div>
                  <Label>Téléphone</Label>
                  <Input value={companyDraft.k5?.telephone ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, telephone: e.target.value } as any })} />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input type="email" value={companyDraft.k5?.email ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, email: e.target.value } as any })} />
                </div>
              </div>
              <Label>Site web</Label>
              <Input value={companyDraft.k5?.siteWeb ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, siteWeb: e.target.value } as any })} />
              <Label>Identifiant fiscal</Label>
              <Input value={companyDraft.k5?.identifiantFiscal ?? ''} onChange={(e)=>setCompanyDraft({ ...companyDraft, k5: { ...companyDraft.k5, identifiantFiscal: e.target.value } as any })} />
            </div>
          </div>
        )}

        {activeCompany && (
          <>
            <Separator />
            <h3 className="text-md font-semibold">Report à nouveaux</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Compte d’ouverture</Label>
                <Select value={companyDraft.reportANouveaux?.compteOuvertureId ?? ''} onValueChange={(v)=>setCompanyDraft({ ...companyDraft, reportANouveaux: { ...(companyDraft.reportANouveaux||{}), compteOuvertureId: v } as any })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Compte de bénéfice</Label>
                <Select value={companyDraft.reportANouveaux?.compteBeneficeId ?? ''} onValueChange={(v)=>setCompanyDraft({ ...companyDraft, reportANouveaux: { ...(companyDraft.reportANouveaux||{}), compteBeneficeId: v } as any })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Compte de perte</Label>
                <Select value={companyDraft.reportANouveaux?.comptePerteId ?? ''} onValueChange={(v)=>setCompanyDraft({ ...companyDraft, reportANouveaux: { ...(companyDraft.reportANouveaux||{}), comptePerteId: v } as any })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={handlePrefillRAN}>Pré-remplir RAN</Button>
            </div>
            <Separator className="my-4" />
            <h3 className="text-md font-semibold">Contacts</h3>
            <div className="space-y-3">
              {(companyDraft.contacts ?? []).map((ct, idx) => (
                <div key={ct.id || idx} className="grid grid-cols-1 md:grid-cols-7 gap-3 items-end border rounded-md p-3">
                  <div>
                    <Label>Civilité</Label>
                    <Select value={ct.civilite as any} onValueChange={(v)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], civilite: v as any } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M.">M.</SelectItem>
                        <SelectItem value="Mme">Mme</SelectItem>
                        <SelectItem value="Mlle">Mlle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Nom</Label>
                    <Input value={ct.nom || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], nom: e.target.value } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div>
                    <Label>Prénom</Label>
                    <Input value={ct.prenom || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], prenom: e.target.value } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div>
                    <Label>Service</Label>
                    <Input value={ct.service || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], service: e.target.value } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div>
                    <Label>Fonction</Label>
                    <Input value={ct.fonction || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], fonction: e.target.value } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div>
                    <Label>Téléphone</Label>
                    <Input value={ct.k5?.telephone || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], k5: { ...(arr[idx].k5||{}), telephone: e.target.value } } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input type="email" value={ct.k5?.email || ''} onChange={(e)=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr[idx] = { ...arr[idx], k5: { ...(arr[idx].k5||{}), email: e.target.value } } as any;
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }} />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="destructive" onClick={()=>{
                      const arr = [...(companyDraft.contacts||[])];
                      arr.splice(idx,1);
                      setCompanyDraft({ ...companyDraft, contacts: arr as any });
                    }}>Supprimer</Button>
                  </div>
                </div>
              ))}
              <div>
                <Button variant="outline" onClick={()=>{
                  const id = (crypto as any).randomUUID?.() ?? `ct-${Date.now()}`;
                  const arr = [...(companyDraft.contacts||[])];
                  arr.push({ id, civilite: 'M.', nom: '', prenom: '', service: '', fonction: '', k5: { adresse: '', ville: '', pays: 'Cameroun', telephone: '', email: '' } as any } as any);
                  setCompanyDraft({ ...companyDraft, contacts: arr as any });
                }}>Ajouter un contact</Button>
              </div>
            </div>
            {companyInfo && (
              <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">{companyInfo}</div>
            )}
            {companyWarn && (
              <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded px-3 py-2">{companyWarn}</div>
            )}
            <div className="flex justify-end mt-4">
              <Button onClick={handleSaveCompany}>Enregistrer la société</Button>
            </div>
          </>
        )}
      </Card>

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">Clients</h2>
        <div>
          <Button variant="outline" onClick={() => {
            const id = addClient({
              raisonSociale: 'Nouveau client',
              k5: { adresse: '', ville: '', pays: 'Cameroun' },
              numero: '',
              emailFacturation: '',
              telephone: '',
              defaultVatId: settings.defaultVatId ?? null,
              conditionsPaiementJours: 0,
            });
          }}>Ajouter un client</Button>
        </div>
        <div className="space-y-3">
          {(settings.clients ?? []).map((cl) => (
            <div key={cl.id} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end border rounded-md p-3">
              <div>
                <Label>Raison sociale</Label>
                <Input value={cl.raisonSociale}
                  onChange={(e)=>updateClient(cl.id, { raisonSociale: e.target.value })} />
              </div>
              <div>
                <Label>Code client</Label>
                <Input value={cl.numero || ''}
                  onChange={(e)=>updateClient(cl.id, { numero: e.target.value })} />
              </div>
              <div>
                <Label>Email facturation</Label>
                <Input type="email" value={cl.emailFacturation || ''}
                  onChange={(e)=>updateClient(cl.id, { emailFacturation: e.target.value })} />
              </div>
              <div>
                <Label>Téléphone</Label>
                <Input value={cl.telephone || ''}
                  onChange={(e)=>updateClient(cl.id, { telephone: e.target.value })} />
              </div>
              <div>
                <Label>TVA par défaut</Label>
                <Select value={cl.defaultVatId ?? ''} onValueChange={(v)=>updateClient(cl.id, { defaultVatId: v || null })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">(aucun)</SelectItem>
                    {sortedRates.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.name} ({r.rate}%)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Délai (jours)</Label>
                <Input type="number" value={cl.conditionsPaiementJours ?? 0}
                  onChange={(e)=>updateClient(cl.id, { conditionsPaiementJours: Number(e.target.value) })} />
              </div>
              <div className="md:col-span-6 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label>Adresse</Label>
                  <Input value={cl.k5?.adresse || ''} onChange={(e)=>updateClient(cl.id, { k5: { ...cl.k5, adresse: e.target.value } })} />
                </div>
                <div>
                  <Label>Ville</Label>
                  <Input value={cl.k5?.ville || ''} onChange={(e)=>updateClient(cl.id, { k5: { ...cl.k5, ville: e.target.value } })} />
                </div>
                <div>
                  <Label>Pays</Label>
                  <Input value={cl.k5?.pays || 'Cameroun'} onChange={(e)=>updateClient(cl.id, { k5: { ...cl.k5, pays: e.target.value } })} />
                </div>
              </div>
              <div className="md:col-span-6 flex justify-end">
                <Button variant="destructive" onClick={()=>removeClient(cl.id)}>Supprimer</Button>
              </div>
            </div>
          ))}
          {(settings.clients ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">Aucun client. Ajoutez-en au moins un pour l'autoremplissage des factures.</p>
          )}
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <h2 className="text-lg font-semibold">Articles</h2>
        <div>
          <Button variant="outline" onClick={() => {
            const id = addArticle({ name: 'Nouvel article', price: 0, vatId: settings.defaultVatId ?? null, code: '' });
          }}>Ajouter un article</Button>
        </div>
        <div className="space-y-3">
          {(settings.articles ?? []).map((ar) => (
            <div key={ar.id} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end border rounded-md p-3">
              <div>
                <Label>Code</Label>
                <Input value={ar.code || ''} onChange={(e)=>updateArticle(ar.id, { code: e.target.value })} />
              </div>
              <div>
                <Label>Nom</Label>
                <Input value={ar.name} onChange={(e)=>updateArticle(ar.id, { name: e.target.value })} />
              </div>
              <div>
                <Label>Prix HT</Label>
                <Input type="number" value={ar.price}
                  onChange={(e)=>updateArticle(ar.id, { price: Number(e.target.value) })} />
              </div>
              <div>
                <Label>TVA suggérée</Label>
                <Select value={ar.vatId ?? ''} onValueChange={(v)=>updateArticle(ar.id, { vatId: v || null })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">(aucun)</SelectItem>
                    {sortedRates.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.name} ({r.rate}%)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end">
                <Button variant="destructive" onClick={()=>removeArticle(ar.id)}>Supprimer</Button>
              </div>
            </div>
          ))}
          {(settings.articles ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">Aucun article. Ajoutez une liste légère d'articles pour accélérer la saisie des factures.</p>
          )}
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
