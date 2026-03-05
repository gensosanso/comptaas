import React, { useEffect, useState } from 'react';
import { useJournals } from '@/lib/journals/context';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  FilterIcon,
  FileTextIcon,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useSettings } from '@/lib/settings/context';

interface AchatEntry {
  id: string;
  date: Date;
  reference: string;
  fournisseur: string;
  facture: string;
  montantHT: number;
  tva: number;
  montantTTC: number;
  typeAchat: 'marchandises' | 'services' | 'immobilisations';
  statut: 'brouillon' | 'valide' | 'comptabilise';
  description: string;
  companyId?: string | null;
}

const JournalAchat = () => {
  const { addEntry } = useJournals();
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<AchatEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'ACH-2024-001',
      fournisseur: 'FOURNISSEUR SARL',
      facture: 'F-2024-0123',
      montantHT: 850000,
      tva: 153000,
      montantTTC: 1003000,
      typeAchat: 'marchandises',
      statut: 'valide',
      description: 'Achat de marchandises diverses',
      companyId: activeCompany?.id || settings.activeCompanyId || null,
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<AchatEntry>>({
    date: new Date(),
    typeAchat: 'marchandises',
    statut: 'brouillon'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:company_filter:ACH';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(companyFilterKey);
      if (saved !== null) setCompanyFilter(saved);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(companyFilterKey, companyFilter);
    } catch {}
  }, [companyFilter]);

  const fournisseurs = [
    'FOURNISSEUR SARL',
    'DISTRIBUTEUR SA',
    'SERVICES PLUS',
    'EQUIPEMENTS PRO'
  ];

  const typesAchat = [
    { value: 'marchandises', label: 'Marchandises', comptes: ['601000', '445100'] },
    { value: 'services', label: 'Services', comptes: ['607000', '445100'] },
    { value: 'immobilisations', label: 'Immobilisations', comptes: ['211000', '445100'] }
  ];

  const calculateTTC = (ht: number, tauxTva = 18) => {
    const tva = (ht * tauxTva) / 100;
    return { tva, ttc: ht + tva };
  };

  const handleMontantHTChange = (value: string) => {
    const ht = parseFloat(value) || 0;
    const { tva, ttc } = calculateTTC(ht);
    setNewEntry({
      ...newEntry,
      montantHT: ht,
      tva,
      montantTTC: ttc
    });
  };

  const generateEcritureComptable = (entry: AchatEntry) => {
    const typeAchat = typesAchat.find(t => t.value === entry.typeAchat);
    return {
      date: entry.date,
      reference: entry.reference,
      description: `Achat - ${entry.description}`,
      lignes: [
        {
          compte: typeAchat?.comptes[0] || '601000',
          libelle: `Achat ${entry.typeAchat}`,
          debit: entry.montantHT,
          credit: 0
        },
        {
          compte: '445100',
          libelle: 'TVA récupérable',
          debit: entry.tva,
          credit: 0
        },
        {
          compte: '401000',
          libelle: `Fournisseur - ${entry.fournisseur}`,
          debit: 0,
          credit: entry.montantTTC
        }
      ]
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.fournisseur || !newEntry.montantHT) return;

    const entry: AchatEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `ACH-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      fournisseur: newEntry.fournisseur!,
      facture: newEntry.facture || '',
      montantHT: newEntry.montantHT!,
      tva: newEntry.tva || 0,
      montantTTC: newEntry.montantTTC || newEntry.montantHT!,
      typeAchat: newEntry.typeAchat as 'marchandises' | 'services' | 'immobilisations',
      statut: 'brouillon',
      description: newEntry.description || '',
      companyId: settings.activeCompanyId || null,
    };

    setEntries([...entries, entry]);

    // Enregistrer l'écriture comptable standardisée dans JournalsContext
    const ecrt = generateEcritureComptable(entry);
    const lignes = ecrt.lignes.map((l, idx) => ({
      id: `l-${Date.now()}-${idx}`,
      compteCode: l.compte,
      libelle: l.libelle,
      debit: l.debit || 0,
      credit: l.credit || 0,
    }));
    addEntry({
      journalId: 'J-ACH',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.reference,
      facture: entry.facture,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setNewEntry({ date: new Date(), typeAchat: 'marchandises', statut: 'brouillon' });
    setShowForm(false);
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'brouillon':
        return <Badge variant="secondary">Brouillon</Badge>;
      case 'valide':
        return <Badge variant="default">Validé</Badge>;
      case 'comptabilise':
        return <Badge variant="outline" className="border-green-500 text-green-600">Comptabilisé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const filteredEntries = entries.filter(entry =>
    (!companyFilter || entry.companyId === companyFilter) && (
      entry.fournisseur.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.facture.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      {/* En-tête et actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-2 items-end">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
          <div>
            <Label>Société</Label>
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger className="w-56"><SelectValue placeholder="Toutes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes</SelectItem>
                {settings.companies.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.raisonSociale}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <PlusIcon className="h-4 w-4" />
          Nouvel Achat
        </Button>
      </div>

      {/* Formulaire de saisie */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nouveau Journal d'Achat</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Société</Label>
                  <Input value={activeCompany?.raisonSociale || '—'} readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {newEntry.date ? format(newEntry.date, "dd/MM/yyyy", { locale: fr }) : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={newEntry.date}
                        onSelect={(date) => setNewEntry({ ...newEntry, date })}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fournisseur">Fournisseur</Label>
                  <Select
                    value={newEntry.fournisseur}
                    onValueChange={(value) => setNewEntry({ ...newEntry, fournisseur: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un fournisseur" />
                    </SelectTrigger>
                    <SelectContent>
                      {fournisseurs.map((fournisseur) => (
                        <SelectItem key={fournisseur} value={fournisseur}>
                          {fournisseur}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facture">N° Facture</Label>
                  <Input
                    id="facture"
                    value={newEntry.facture || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, facture: e.target.value })}
                    placeholder="F-2024-XXXX"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typeAchat">Type d'Achat</Label>
                  <Select
                    value={newEntry.typeAchat}
                    onValueChange={(value) => setNewEntry({ ...newEntry, typeAchat: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typesAchat.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="montantHT">Montant HT</Label>
                  <Input
                    id="montantHT"
                    type="number"
                    value={newEntry.montantHT || ''}
                    onChange={(e) => handleMontantHTChange(e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Montant TTC</Label>
                  <Input
                    value={newEntry.montantTTC?.toLocaleString('fr-FR') || '0'}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEntry.description || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  placeholder="Description de l'achat..."
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">Enregistrer</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tableau des entrées */}
      <Card>
        <CardHeader>
          <CardTitle>Entrées du Journal des Achats</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Fournisseur</TableHead>
                <TableHead>Facture</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Montant HT</TableHead>
                <TableHead className="text-right">TVA</TableHead>
                <TableHead className="text-right">Montant TTC</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Société</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {format(entry.date, "dd/MM/yyyy", { locale: fr })}
                  </TableCell>
                  <TableCell className="font-medium">{entry.reference}</TableCell>
                  <TableCell>{entry.fournisseur}</TableCell>
                  <TableCell>{entry.facture}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {typesAchat.find(t => t.value === entry.typeAchat)?.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {entry.montantHT.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right">
                    {entry.tva.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {entry.montantTTC.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell>{getStatutBadge(entry.statut)}</TableCell>
                  <TableCell>{settings.companies.find(c => c.id === entry.companyId)?.raisonSociale || '—'}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline">
                        <FileTextIcon className="h-4 w-4" />
                      </Button>
                      {entry.statut === 'brouillon' && (
                        <Button size="sm" variant="outline">
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default JournalAchat;
