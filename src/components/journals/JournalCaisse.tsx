import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign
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
import { useJournals } from '@/lib/journals/context';
import { useSettings } from '@/lib/settings/context';

interface CaisseEntry {
  id: string;
  date: Date;
  reference: string;
  type: 'entree' | 'sortie';
  motif: string;
  montant: number;
  contrepartie: string;
  piece: string;
  description: string;
  soldePrecedent: number;
  soldeApres: number;
  companyId?: string | null;
}

const JournalCaisse = () => {
  const { addEntry } = useJournals();
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<CaisseEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'CAI-2024-001',
      type: 'entree',
      motif: 'Vente au comptant',
      montant: 125000,
      contrepartie: '701000',
      piece: 'V-2024-0156',
      description: 'Encaissement vente client ACME',
      soldePrecedent: 850000,
      soldeApres: 975000,
      companyId: activeCompany?.id || settings.activeCompanyId || null
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<CaisseEntry>>({
    date: new Date(),
    type: 'entree'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const [soldeActuel, setSoldeActuel] = useState(975000);
  const companyFilterKey = 'comptasaas:company_filter:CAI';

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

  const motifsEntree = [
    { value: 'vente-comptant', label: 'Vente au comptant', compte: '701000' },
    { value: 'remboursement', label: 'Remboursement', compte: '467000' },
    { value: 'avance-client', label: 'Avance client', compte: '419000' },
    { value: 'produits-financiers', label: 'Produits financiers', compte: '771000' },
    { value: 'autres-produits', label: 'Autres produits', compte: '758000' }
  ];

  const motifsSortie = [
    { value: 'achat-comptant', label: 'Achat au comptant', compte: '601000' },
    { value: 'frais-generaux', label: 'Frais généraux', compte: '623000' },
    { value: 'salaires', label: 'Paiement salaires', compte: '421000' },
    { value: 'impots-taxes', label: 'Impôts et taxes', compte: '635000' },
    { value: 'charges-financieres', label: 'Charges financières', compte: '672000' }
  ];

  const getMotifs = () => {
    return newEntry.type === 'entree' ? motifsEntree : motifsSortie;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.motif || !newEntry.montant) return;

    const montant = newEntry.montant!;
    const nouveauSolde = newEntry.type === 'entree' 
      ? soldeActuel + montant 
      : soldeActuel - montant;

    const entry: CaisseEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `CAI-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      type: newEntry.type as 'entree' | 'sortie',
      motif: newEntry.motif!,
      montant,
      contrepartie: newEntry.contrepartie || '',
      piece: newEntry.piece || '',
      description: newEntry.description || '',
      soldePrecedent: soldeActuel,
      soldeApres: nouveauSolde,
      companyId: settings.activeCompanyId || null
    };

    setEntries([...entries, entry]);
        // Enregistrer l'écriture comptable dans JournalsContext
    const ecrt = generateEcritureComptable(entry);
    const lignes = ecrt.lignes.map((l, idx) => ({
      id: `l-${Date.now()}-${idx}`,
      compteCode: l.compte,
      libelle: l.libelle,
      debit: l.debit || 0,
      credit: l.credit || 0,
    }));
    addEntry({
      journalId: 'J-CAI',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.reference,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setSoldeActuel(nouveauSolde);
    setNewEntry({ date: new Date(), type: 'entree' });
    setShowForm(false);
  };

  const generateEcritureComptable = (entry: CaisseEntry) => {
    if (entry.type === 'entree') {
      return {
        date: entry.date,
        reference: entry.reference,
        description: `Entrée caisse - ${entry.description}`,
        lignes: [
          {
            compte: '570000',
            libelle: 'Caisse',
            debit: entry.montant,
            credit: 0
          },
          {
            compte: entry.contrepartie,
            libelle: entry.motif,
            debit: 0,
            credit: entry.montant
          }
        ]
      };
    } else {
      return {
        date: entry.date,
        reference: entry.reference,
        description: `Sortie caisse - ${entry.description}`,
        lignes: [
          {
            compte: entry.contrepartie,
            libelle: entry.motif,
            debit: entry.montant,
            credit: 0
          },
          {
            compte: '570000',
            libelle: 'Caisse',
            debit: 0,
            credit: entry.montant
          }
        ]
      };
    }
  };

  const getTotalEntrees = () => {
    return entries
      .filter(e => e.type === 'entree')
      .reduce((sum, e) => sum + e.montant, 0);
  };

  const getTotalSorties = () => {
    return entries
      .filter(e => e.type === 'sortie')
      .reduce((sum, e) => sum + e.montant, 0);
  };

  const filteredEntries = entries.filter(entry =>
  (!companyFilter || entry.companyId === companyFilter) && (
    entry.motif.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.description.toLowerCase().includes(searchTerm.toLowerCase())
  )
);

  return (
    <div className="space-y-6">
      {/* Statistiques de caisse */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Solde Actuel</p>
                <p className="text-xl font-bold">{soldeActuel.toLocaleString('fr-FR')} XAF</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Entrées</p>
                <p className="text-xl font-bold text-green-600">
                  +{getTotalEntrees().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Sorties</p>
                <p className="text-xl font-bold text-red-600">
                  -{getTotalSorties().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Mouvement Net</p>
                <p className={cn(
                  "text-xl font-bold",
                  (getTotalEntrees() - getTotalSorties()) >= 0 ? "text-green-600" : "text-red-600"
                )}>
                  {(getTotalEntrees() - getTotalSorties()).toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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
          Nouvelle Opération
        </Button>
  </div>

      {/* Formulaire de saisie */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Nouvelle Opération de Caisse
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
                  <Label htmlFor="type">Type d'Opération</Label>
                  <Select
                    value={newEntry.type}
                    onValueChange={(value) => setNewEntry({ ...newEntry, type: value as any, motif: '' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entree">Entrée (+)</SelectItem>
                      <SelectItem value="sortie">Sortie (-)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="motif">Motif</Label>
                  <Select
                    value={newEntry.motif}
                    onValueChange={(value) => {
                      const motif = getMotifs().find(m => m.value === value);
                      setNewEntry({ 
                        ...newEntry, 
                        motif: value,
                        contrepartie: motif?.compte || ''
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un motif" />
                    </SelectTrigger>
                    <SelectContent>
                      {getMotifs().map((motif) => (
                        <SelectItem key={motif.value} value={motif.value}>
                          {motif.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="montant">Montant</Label>
                  <Input
                    id="montant"
                    type="number"
                    value={newEntry.montant || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, montant: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="piece">N° Pièce</Label>
                  <Input
                    id="piece"
                    value={newEntry.piece || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, piece: e.target.value })}
                    placeholder="Référence pièce justificative"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Solde Après Opération</Label>
                  <Input
                    value={newEntry.montant ? 
                      (newEntry.type === 'entree' 
                        ? (soldeActuel + newEntry.montant).toLocaleString('fr-FR')
                        : (soldeActuel - newEntry.montant).toLocaleString('fr-FR')
                      ) : soldeActuel.toLocaleString('fr-FR')
                    }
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
                  placeholder="Description de l'opération..."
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

      {/* Tableau des mouvements */}
      <Card>
        <CardHeader>
          <CardTitle>Mouvements de Caisse</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Motif</TableHead>
                <TableHead>N° Pièce</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead className="text-right">Solde Avant</TableHead>
                <TableHead className="text-right">Solde Après</TableHead>
                <TableHead>Société</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {format(entry.date, "dd/MM/yyyy", { locale: fr })}
                  </TableCell>
                  <TableCell className="font-medium">{entry.reference}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={entry.type === 'entree' ? 'default' : 'destructive'}
                      className={entry.type === 'entree' ? 'bg-green-500' : ''}
                    >
                      {entry.type === 'entree' ? 'Entrée' : 'Sortie'}
                    </Badge>
                  </TableCell>
                  <TableCell>{entry.motif}</TableCell>
                  <TableCell>{entry.piece}</TableCell>
                  <TableCell className={cn(
                    "text-right font-medium",
                    entry.type === 'entree' ? 'text-green-600' : 'text-red-600'
                  )}>
                    {entry.type === 'entree' ? '+' : '-'}{entry.montant.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right">
                    {entry.soldePrecedent.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {entry.soldeApres.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell>{settings.companies.find(c => c.id === entry.companyId)?.raisonSociale || '—'}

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

export default JournalCaisse;