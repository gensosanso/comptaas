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
  Receipt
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
import { useSettings } from '@/lib/settings/context';

interface VenteEntry {
  id: string;
  date: Date;
  reference: string;
  client: string;
  facture: string;
  montantHT: number;
  tva: number;
  montantTTC: number;
  typeVente: 'produits' | 'services' | 'marchandises';
  modePaiement: 'especes' | 'cheque' | 'virement' | 'carte' | 'credit';
  statut: 'brouillon' | 'valide' | 'comptabilise' | 'paye';
  description: string;
  companyId?: string | null;
}

const JournalVente = () => {
  const { addEntry } = useJournals();
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<VenteEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'VTE-2024-001',
      client: 'CLIENT SA',
      facture: 'V-2024-0156',
      montantHT: 1250000,
      tva: 225000,
      montantTTC: 1475000,
      typeVente: 'produits',
      modePaiement: 'virement',
      statut: 'valide',
      description: 'Vente de produits finis',
      companyId: activeCompany?.id || settings.activeCompanyId || null,
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<VenteEntry>>({
    date: new Date(),
    typeVente: 'produits',
    modePaiement: 'especes',
    statut: 'brouillon'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:company_filter:VTE';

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

  const clients = [
    'CLIENT SA',
    'ENTREPRISE SARL',
    'DISTRIBUTEUR PLUS',
    'COMMERCE GENERAL'
  ];

  const typesVente = [
    { value: 'produits', label: 'Produits finis', compte: '701000' },
    { value: 'marchandises', label: 'Marchandises', compte: '707000' },
    { value: 'services', label: 'Prestations de services', compte: '706000' }
  ];

  const modesPaiement = [
    { value: 'especes', label: 'Espèces', compte: '570000' },
    { value: 'cheque', label: 'Chèque', compte: '512000' },
    { value: 'virement', label: 'Virement', compte: '512000' },
    { value: 'carte', label: 'Carte bancaire', compte: '512000' },
    { value: 'credit', label: 'À crédit', compte: '411000' }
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

  const generateEcritureComptable = (entry: VenteEntry) => {
    const typeVente = typesVente.find(t => t.value === entry.typeVente);
    const modePaiement = modesPaiement.find(m => m.value === entry.modePaiement);

    return {
      date: entry.date,
      reference: entry.reference,
      description: `Vente - ${entry.description}`,
      lignes: [
        {
          compte: modePaiement?.compte || '411000',
          libelle: `${modePaiement?.label} - ${entry.client}`,
          debit: entry.montantTTC,
          credit: 0
        },
        {
          compte: typeVente?.compte || '701000',
          libelle: `Vente ${entry.typeVente}`,
          debit: 0,
          credit: entry.montantHT
        },
        {
          compte: '443100',
          libelle: 'TVA collectée',
          debit: 0,
          credit: entry.tva
        }
      ]
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.client || !newEntry.montantHT) return;

    const entry: VenteEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `VTE-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      client: newEntry.client!,
      facture: newEntry.facture || '',
      montantHT: newEntry.montantHT!,
      tva: newEntry.tva || 0,
      montantTTC: newEntry.montantTTC || newEntry.montantHT!,
      typeVente: newEntry.typeVente as any,
      modePaiement: newEntry.modePaiement as any,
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
      journalId: 'J-VTE',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.reference,
      facture: entry.facture,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setNewEntry({ 
      date: new Date(), 
      typeVente: 'produits', 
      modePaiement: 'especes',
      statut: 'brouillon' 
    });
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
      case 'paye':
        return <Badge className="bg-green-500">Payé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const filteredEntries = entries.filter(entry =>
    (!companyFilter || entry.companyId === companyFilter) && (
      entry.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
          Nouvelle Vente
        </Button>
      </div>

      {/* Formulaire de saisie */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Nouvelle Vente
            </CardTitle>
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
                  <Label htmlFor="client">Client</Label>
                  <Select
                    value={newEntry.client}
                    onValueChange={(value) => setNewEntry({ ...newEntry, client: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client} value={client}>
                          {client}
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
                    placeholder="V-2024-XXXX"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typeVente">Type de Vente</Label>
                  <Select
                    value={newEntry.typeVente}
                    onValueChange={(value) => setNewEntry({ ...newEntry, typeVente: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typesVente.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="modePaiement">Mode de Paiement</Label>
                  <Select
                    value={newEntry.modePaiement}
                    onValueChange={(value) => setNewEntry({ ...newEntry, modePaiement: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {modesPaiement.map((mode) => (
                        <SelectItem key={mode.value} value={mode.value}>
                          {mode.label}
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
                  <Label>TVA (18%)</Label>
                  <Input
                    value={newEntry.tva?.toLocaleString('fr-FR') || '0'}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Montant TTC</Label>
                  <Input
                    value={newEntry.montantTTC?.toLocaleString('fr-FR') || '0'}
                    readOnly
                    className="bg-muted font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEntry.description || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  placeholder="Description de la vente..."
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
          <CardTitle>Entrées du Journal des Ventes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Facture</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Mode Paiement</TableHead>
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
                  <TableCell>{entry.client}</TableCell>
                  <TableCell>{entry.facture}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {typesVente.find(t => t.value === entry.typeVente)?.label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {modesPaiement.find(m => m.value === entry.modePaiement)?.label}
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

export default JournalVente;
