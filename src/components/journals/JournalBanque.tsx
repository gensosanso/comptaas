import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useJournals } from '@/lib/journals/context';
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Building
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

interface BanqueEntry {
  id: string;
  date: Date;
  reference: string;
  banque: string;
  typeOperation: 'debit' | 'credit';
  modeOperation: string;
  numeroOperation: string;
  montant: number;
  contrepartie: string;
  description: string;
  statut: 'en-cours' | 'valide' | 'rapproche';
  companyId?: string | null; // <- ajouter
}

const JournalBanque = () => {
  const { addEntry } = useJournals();  
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<BanqueEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'BQ-2024-001',
      banque: 'BGFI Bank',
      typeOperation: 'credit',
      modeOperation: 'virement-recu',
      numeroOperation: 'VIR240156789',
      montant: 2500000,
      contrepartie: '411000',
      description: 'Virement client ENTREPRISE SA',
      statut: 'valide',
      companyId: activeCompany?.id || settings.activeCompanyId || null
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<BanqueEntry>>({
    date: new Date(),
    typeOperation: 'credit',
    statut: 'en-cours'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:company_filter:BQ';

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
  const banques = [
    { nom: 'BGFI Bank', compte: '512100' },
    { nom: 'Afriland First Bank', compte: '512200' },
    { nom: 'Commercial Bank Cameroun', compte: '512300' },
    { nom: 'UBA Cameroun', compte: '512400' },
    { nom: 'Ecobank Cameroun', compte: '512500' }
  ];

  const modesOperationDebit = [
    { value: 'virement-emis', label: 'Virement émis', frais: 5000 },
    { value: 'cheque-emis', label: 'Chèque émis', frais: 0 },
    { value: 'prelevement', label: 'Prélèvement automatique', frais: 2000 },
    { value: 'frais-bancaires', label: 'Frais bancaires', frais: 0 },
    { value: 'retrait', label: 'Retrait espèces', frais: 1000 }
  ];

  const modesOperationCredit = [
    { value: 'virement-recu', label: 'Virement reçu', frais: 0 },
    { value: 'cheque-encaisse', label: 'Chèque encaissé', frais: 1500 },
    { value: 'depot-especes', label: 'Dépôt d\'espèces', frais: 0 },
    { value: 'remise-cheques', label: 'Remise de chèques', frais: 2000 },
    { value: 'produits-financiers', label: 'Produits financiers', frais: 0 }
  ];

  const getModesOperation = () => {
    return newEntry.typeOperation === 'credit' ? modesOperationCredit : modesOperationDebit;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.banque || !newEntry.montant || !newEntry.modeOperation) return;

    const entry: BanqueEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `BQ-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      banque: newEntry.banque!,
      typeOperation: newEntry.typeOperation!,
      modeOperation: newEntry.modeOperation!,
      numeroOperation: newEntry.numeroOperation || '',
      montant: newEntry.montant!,
      contrepartie: newEntry.contrepartie || '',
      description: newEntry.description || '',
      statut: 'en-cours',
      companyId: activeCompany?.id || settings.activeCompanyId || null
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
      journalId: 'J-BQ',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.reference,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setNewEntry({ 
      date: new Date(), 
      typeOperation: 'credit',
      statut: 'en-cours' 
    });
    setShowForm(false);
  };

  const generateEcritureComptable = (entry: BanqueEntry) => {
    const banque = banques.find(b => b.nom === entry.banque);
    const compteBanque = banque?.compte || '512000';

    if (entry.typeOperation === 'credit') {
      return {
        date: entry.date,
        reference: entry.reference,
        description: `Crédit banque - ${entry.description}`,
        lignes: [
          {
            compte: compteBanque,
            libelle: `Banque ${entry.banque}`,
            debit: entry.montant,
            credit: 0
          },
          {
            compte: entry.contrepartie,
            libelle: entry.description,
            debit: 0,
            credit: entry.montant
          }
        ]
      };
    } else {
      return {
        date: entry.date,
        reference: entry.reference,
        description: `Débit banque - ${entry.description}`,
        lignes: [
          {
            compte: entry.contrepartie,
            libelle: entry.description,
            debit: entry.montant,
            credit: 0
          },
          {
            compte: compteBanque,
            libelle: `Banque ${entry.banque}`,
            debit: 0,
            credit: entry.montant
          }
        ]
      };
    }
  };

  const getTotalCredits = () => {
    return entries
      .filter(e => e.typeOperation === 'credit')
      .reduce((sum, e) => sum + e.montant, 0);
  };

  const getTotalDebits = () => {
    return entries
      .filter(e => e.typeOperation === 'debit')
      .reduce((sum, e) => sum + e.montant, 0);
  };

  const getSoldeNet = () => {
    return getTotalCredits() - getTotalDebits();
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'en-cours':
        return <Badge variant="secondary">En cours</Badge>;
      case 'valide':
        return <Badge variant="default">Validé</Badge>;
      case 'rapproche':
        return <Badge className="bg-green-500">Rapproché</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const filteredEntries = entries.filter(entry =>
  (!companyFilter || entry.companyId === companyFilter) && (
    entry.banque.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.numeroOperation.toLowerCase().includes(searchTerm.toLowerCase())
  )
);
  return (
    <div className="space-y-6">
      {/* Statistiques bancaires */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Building className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Solde Net</p>
                <p className={cn(
                  "text-xl font-bold",
                  getSoldeNet() >= 0 ? "text-green-600" : "text-red-600"
                )}>
                  {getSoldeNet().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Crédits</p>
                <p className="text-xl font-bold text-green-600">
                  +{getTotalCredits().toLocaleString('fr-FR')} XAF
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
                <p className="text-sm text-muted-foreground">Total Débits</p>
                <p className="text-xl font-bold text-red-600">
                  -{getTotalDebits().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Opérations</p>
                <p className="text-xl font-bold">{entries.length}</p>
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
              <CreditCard className="h-5 w-5" />
              Nouvelle Opération Bancaire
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
                  <Label htmlFor="banque">Banque</Label>
                  <Select
                    value={newEntry.banque}
                    onValueChange={(value) => setNewEntry({ ...newEntry, banque: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une banque" />
                    </SelectTrigger>
                    <SelectContent>
                      {banques.map((banque) => (
                        <SelectItem key={banque.nom} value={banque.nom}>
                          {banque.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="typeOperation">Type d'Opération</Label>
                  <Select
                    value={newEntry.typeOperation}
                    onValueChange={(value) => setNewEntry({ 
                      ...newEntry, 
                      typeOperation: value as any,
                      modeOperation: ''
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit">Crédit (+)</SelectItem>
                      <SelectItem value="debit">Débit (-)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="modeOperation">Mode d'Opération</Label>
                  <Select
                    value={newEntry.modeOperation}
                    onValueChange={(value) => setNewEntry({ ...newEntry, modeOperation: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un mode" />
                    </SelectTrigger>
                    <SelectContent>
                      {getModesOperation().map((mode) => (
                        <SelectItem key={mode.value} value={mode.value}>
                          {mode.label} {mode.frais > 0 && `(+${mode.frais.toLocaleString('fr-FR')} XAF)`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="numeroOperation">N° Opération</Label>
                  <Input
                    id="numeroOperation"
                    value={newEntry.numeroOperation || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, numeroOperation: e.target.value })}
                    placeholder="Numéro de référence bancaire"
                  />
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
                  <Label htmlFor="contrepartie">Compte de Contrepartie</Label>
                  <Input
                    id="contrepartie"
                    value={newEntry.contrepartie || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, contrepartie: e.target.value })}
                    placeholder="Ex: 411000, 401000..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEntry.description || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  placeholder="Description de l'opération bancaire..."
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

      {/* Tableau des opérations */}
      <Card>
        <CardHeader>
          <CardTitle>Opérations Bancaires</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Banque</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Mode Opération</TableHead>
                <TableHead>N° Opération</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead>Statut</TableHead>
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
                  <TableCell>{entry.banque}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={entry.typeOperation === 'credit' ? 'default' : 'destructive'}
                      className={entry.typeOperation === 'credit' ? 'bg-green-500' : ''}
                    >
                      {entry.typeOperation === 'credit' ? 'Crédit' : 'Débit'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {getModesOperation().find(m => m.value === entry.modeOperation)?.label}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{entry.numeroOperation}</TableCell>
                  <TableCell className={cn(
                    "text-right font-medium",
                    entry.typeOperation === 'credit' ? 'text-green-600' : 'text-red-600'
                  )}>
                    {entry.typeOperation === 'credit' ? '+' : '-'}{entry.montant.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell>{getStatutBadge(entry.statut)}</TableCell>
                  <TableCell>{settings.companies.find(c => c.id === entry.companyId)?.raisonSociale || '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default JournalBanque;