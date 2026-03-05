import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  FileText,
  Calculator,
  AlertCircle,
  CheckCircle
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

interface OperationDiverseEntry {
  id: string;
  date: Date;
  reference: string;
  typeOperation: string;
  description: string;
  montant: number;
  compteDebit: string;
  compteCredit: string;
  pieceJustificative: string;
  statut: 'brouillon' | 'valide' | 'comptabilise';
  validationErrors?: string[];
  companyId?: string | null;
}

const JournalOperationsDiverses = () => {
  const { addEntry } = useJournals();
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<OperationDiverseEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'OD-2024-001',
      typeOperation: 'amortissement',
      description: 'Amortissement matériel informatique',
      montant: 50000,
      compteDebit: '681100',
      compteCredit: '281100',
      pieceJustificative: 'AMORT-2024-001',
      statut: 'valide',
      companyId: activeCompany?.id || settings.activeCompanyId || null,
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<OperationDiverseEntry>>({
    date: new Date(),
    statut: 'brouillon'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:company_filter:OD';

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

  const typesOperations = [
    { 
      value: 'amortissement', 
      label: 'Amortissement', 
      compteDebit: '681100', 
      compteCredit: '281100',
      description: 'Amortissement des immobilisations'
    },
    { 
      value: 'provision', 
      label: 'Provision', 
      compteDebit: '681500', 
      compteCredit: '151000',
      description: 'Constitution de provisions'
    },
    { 
      value: 'regularisation', 
      label: 'Régularisation', 
      compteDebit: '658000', 
      compteCredit: '758000',
      description: 'Régularisation comptable'
    },
    { 
      value: 'reclassement', 
      label: 'Reclassement', 
      compteDebit: '411000', 
      compteCredit: '401000',
      description: 'Reclassement de comptes'
    },
    { 
      value: 'ajustement', 
      label: 'Ajustement', 
      compteDebit: '623000', 
      compteCredit: '445100',
      description: 'Ajustement de charges'
    },
    { 
      value: 'reprise', 
      label: 'Reprise de provision', 
      compteDebit: '151000', 
      compteCredit: '781500',
      description: 'Reprise de provisions'
    },
    { 
      value: 'ecart', 
      label: 'Écart d\'inventaire', 
      compteDebit: '607000', 
      compteCredit: '601000',
      description: 'Écart d\'inventaire'
    },
    { 
      value: 'autre', 
      label: 'Autre opération', 
      compteDebit: '', 
      compteCredit: '',
      description: 'Opération diverse'
    }
  ];

  const comptesOHADA = [
    { code: '101000', name: 'Capital' },
    { code: '151000', name: 'Provisions pour risques et charges' },
    { code: '211000', name: 'Terrains' },
    { code: '218000', name: 'Autres immobilisations corporelles' },
    { code: '281100', name: 'Amortissements des immobilisations corporelles' },
    { code: '401000', name: 'Fournisseurs' },
    { code: '411000', name: 'Clients' },
    { code: '445100', name: 'TVA récupérable' },
    { code: '512000', name: 'Banques' },
    { code: '570000', name: 'Caisse' },
    { code: '601000', name: 'Achats de marchandises' },
    { code: '607000', name: 'Achats d\'études et prestations' },
    { code: '623000', name: 'Frais de transport' },
    { code: '658000', name: 'Autres charges d\'exploitation' },
    { code: '661000', name: 'Salaires et traitements' },
    { code: '681100', name: 'Dotations aux amortissements' },
    { code: '681500', name: 'Dotations aux provisions' },
    { code: '701000', name: 'Ventes de produits finis' },
    { code: '758000', name: 'Autres produits d\'exploitation' },
    { code: '781500', name: 'Reprises sur provisions' }
  ];

  const handleTypeOperationChange = (type: string) => {
    const typeOp = typesOperations.find(t => t.value === type);
    setNewEntry({
      ...newEntry,
      typeOperation: type,
      compteDebit: typeOp?.compteDebit || '',
      compteCredit: typeOp?.compteCredit || ''
    });
  };

  const validateEntry = (entry: Partial<OperationDiverseEntry>) => {
    const errors: string[] = [];
    
    if (!entry.typeOperation) errors.push('Type d\'opération requis');
    if (!entry.description?.trim()) errors.push('Description requise');
    if (!entry.montant || entry.montant <= 0) errors.push('Montant requis et positif');
    if (!entry.compteDebit) errors.push('Compte débit requis');
    if (!entry.compteCredit) errors.push('Compte crédit requis');
    if (entry.compteDebit === entry.compteCredit) errors.push('Les comptes débit et crédit doivent être différents');
    
    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateEntry(newEntry);
    if (errors.length > 0) {
      setNewEntry({ ...newEntry, validationErrors: errors });
      return;
    }

    const entry: OperationDiverseEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `OD-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      typeOperation: newEntry.typeOperation!,
      description: newEntry.description!,
      montant: newEntry.montant!,
      compteDebit: newEntry.compteDebit!,
      compteCredit: newEntry.compteCredit!,
      pieceJustificative: newEntry.pieceJustificative || '',
      statut: 'brouillon',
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
      journalId: 'J-OD',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.pieceJustificative,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setNewEntry({ date: new Date(), statut: 'brouillon' });
    setShowForm(false);
  };

  const generateEcritureComptable = (entry: OperationDiverseEntry) => {
    return {
      date: entry.date,
      reference: entry.reference,
      description: entry.description,
      lignes: [
        {
          compte: entry.compteDebit,
          libelle: entry.description,
          debit: entry.montant,
          credit: 0
        },
        {
          compte: entry.compteCredit,
          libelle: entry.description,
          debit: 0,
          credit: entry.montant
        }
      ]
    };
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'brouillon':
        return <Badge variant="secondary">Brouillon</Badge>;
      case 'valide':
        return <Badge variant="default">Validé</Badge>;
      case 'comptabilise':
        return <Badge className="bg-green-500">Comptabilisé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const getTypeOperationLabel = (type: string) => {
    return typesOperations.find(t => t.value === type)?.label || type;
  };

  const getCompteName = (code: string) => {
    return comptesOHADA.find(c => c.code === code)?.name || code;
  };

  const filteredEntries = entries.filter(entry =>
    (!companyFilter || entry.companyId === companyFilter) && (
      entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.typeOperation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.pieceJustificative.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Opérations</p>
                <p className="text-xl font-bold">{entries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Montant Total</p>
                <p className="text-xl font-bold text-green-600">
                  {entries.reduce((sum, e) => sum + e.montant, 0).toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Validées</p>
                <p className="text-xl font-bold text-green-600">
                  {entries.filter(e => e.statut === 'valide').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">En Attente</p>
                <p className="text-xl font-bold text-orange-600">
                  {entries.filter(e => e.statut === 'brouillon').length}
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
              <FileText className="h-5 w-5" />
              Nouvelle Opération Diverse
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  <Label htmlFor="typeOperation">Type d'Opération</Label>
                  <Select
                    value={newEntry.typeOperation}
                    onValueChange={handleTypeOperationChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {typesOperations.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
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
                  <Label htmlFor="compteDebit">Compte Débit</Label>
                  <Select
                    value={newEntry.compteDebit}
                    onValueChange={(value) => setNewEntry({ ...newEntry, compteDebit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un compte" />
                    </SelectTrigger>
                    <SelectContent>
                      {comptesOHADA.map((compte) => (
                        <SelectItem key={compte.code} value={compte.code}>
                          {compte.code} - {compte.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="compteCredit">Compte Crédit</Label>
                  <Select
                    value={newEntry.compteCredit}
                    onValueChange={(value) => setNewEntry({ ...newEntry, compteCredit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un compte" />
                    </SelectTrigger>
                    <SelectContent>
                      {comptesOHADA.map((compte) => (
                        <SelectItem key={compte.code} value={compte.code}>
                          {compte.code} - {compte.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pieceJustificative">Pièce Justificative</Label>
                  <Input
                    id="pieceJustificative"
                    value={newEntry.pieceJustificative || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, pieceJustificative: e.target.value })}
                    placeholder="Référence de la pièce"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newEntry.description || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  placeholder="Description détaillée de l'opération..."
                />
              </div>

              {/* Affichage des erreurs de validation */}
              {newEntry.validationErrors && newEntry.validationErrors.length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
                    <AlertCircle className="h-4 w-4" />
                    Erreurs de validation
                  </div>
                  <ul className="text-sm text-red-600 space-y-1">
                    {newEntry.validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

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
          <CardTitle>Opérations Diverses</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Compte Débit</TableHead>
                <TableHead>Compte Crédit</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead>Pièce</TableHead>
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
                  <TableCell>
                    <Badge variant="outline">
                      {getTypeOperationLabel(entry.typeOperation)}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{entry.description}</TableCell>
                  <TableCell className="text-sm">
                    {entry.compteDebit} - {getCompteName(entry.compteDebit)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {entry.compteCredit} - {getCompteName(entry.compteCredit)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {entry.montant.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-sm">{entry.pieceJustificative}</TableCell>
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

export default JournalOperationsDiverses;
