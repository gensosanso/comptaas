import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  Users,
  Calculator,
  DollarSign,
  FileText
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
import { useJournals } from '@/lib/journals/context';
import { useSettings } from '@/lib/settings/context';

interface PaieEntry {
  id: string;
  date: Date;
  reference: string;
  periode: string;
  employe: string;
  poste: string;
  salaireBase: number;
  primes: number;
  heuresSupp: number;
  salaireBrut: number;
  cotisationsCnps: number;
  cotisationsCrtv: number;
  impotSalaire: number;
  totalRetenues: number;
  salaireNet: number;
  chargesPatronales: number;
  totalCharges: number;
  statut: 'brouillon' | 'valide' | 'paye';
  companyId?: string | null;
}

const JournalPaie = () => {
  const { addEntry } = useJournals();
  const { settings } = useSettings();
  const activeCompany = settings.companies.find(c => c.id === settings.activeCompanyId) ?? null;
  const [entries, setEntries] = useState<PaieEntry[]>([
    {
      id: '1',
      date: new Date(),
      reference: 'PAIE-2024-001',
      periode: 'Janvier 2024',
      employe: 'MBALLA Jean Pierre',
      poste: 'Comptable',
      salaireBase: 450000,
      primes: 75000,
      heuresSupp: 25000,
      salaireBrut: 550000,
      cotisationsCnps: 22000,
      cotisationsCrtv: 5500,
      impotSalaire: 65000,
      totalRetenues: 92500,
      salaireNet: 457500,
      chargesPatronales: 88000,
      totalCharges: 638000,
      statut: 'valide',
      companyId: activeCompany?.id || settings.activeCompanyId || null,
    }
  ]);

  const [newEntry, setNewEntry] = useState<Partial<PaieEntry>>({
    date: new Date(),
    statut: 'brouillon'
  });

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const companyFilterKey = 'comptasaas:company_filter:PAIE';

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

  const employes = [
    { nom: 'MBALLA Jean Pierre', poste: 'Comptable', salaireBase: 450000 },
    { nom: 'NKOMO Marie Claire', poste: 'Secrétaire', salaireBase: 350000 },
    { nom: 'FOUDA Paul', poste: 'Commercial', salaireBase: 400000 },
    { nom: 'BIYA Sandrine', poste: 'Assistante', salaireBase: 300000 }
  ];

  const periodes = [
    'Janvier 2024', 'Février 2024', 'Mars 2024', 'Avril 2024',
    'Mai 2024', 'Juin 2024', 'Juillet 2024', 'Août 2024',
    'Septembre 2024', 'Octobre 2024', 'Novembre 2024', 'Décembre 2024'
  ];

  const calculerPaie = (salaireBase: number, primes: number = 0, heuresSupp: number = 0) => {
    const salaireBrut = salaireBase + primes + heuresSupp;
    
    // Cotisations CNPS (4% du salaire brut)
    const cotisationsCnps = salaireBrut * 0.04;
    
    // Cotisations CRTV (1% du salaire brut)
    const cotisationsCrtv = salaireBrut * 0.01;
    
    // Impôt sur salaire (calcul simplifié)
    let impotSalaire = 0;
    if (salaireBrut <= 62000) {
      impotSalaire = 0;
    } else if (salaireBrut <= 130000) {
      impotSalaire = (salaireBrut - 62000) * 0.1;
    } else if (salaireBrut <= 300000) {
      impotSalaire = 6800 + (salaireBrut - 130000) * 0.15;
    } else {
      impotSalaire = 32300 + (salaireBrut - 300000) * 0.25;
    }
    
    const totalRetenues = cotisationsCnps + cotisationsCrtv + impotSalaire;
    const salaireNet = salaireBrut - totalRetenues;
    
    // Charges patronales (16% du salaire brut)
    const chargesPatronales = salaireBrut * 0.16;
    const totalCharges = salaireBrut + chargesPatronales;

    return {
      salaireBrut,
      cotisationsCnps,
      cotisationsCrtv,
      impotSalaire,
      totalRetenues,
      salaireNet,
      chargesPatronales,
      totalCharges
    };
  };

  const handleEmployeChange = (employeNom: string) => {
    const employe = employes.find(e => e.nom === employeNom);
    if (employe) {
      const calculs = calculerPaie(employe.salaireBase, newEntry.primes, newEntry.heuresSupp);
      setNewEntry({
        ...newEntry,
        employe: employeNom,
        poste: employe.poste,
        salaireBase: employe.salaireBase,
        ...calculs
      });
    }
  };

  const handleMontantChange = (field: 'primes' | 'heuresSupp', value: string) => {
    const montant = parseFloat(value) || 0;
    const salaireBase = newEntry.salaireBase || 0;
    const primes = field === 'primes' ? montant : (newEntry.primes || 0);
    const heuresSupp = field === 'heuresSupp' ? montant : (newEntry.heuresSupp || 0);
    
    const calculs = calculerPaie(salaireBase, primes, heuresSupp);
    setNewEntry({
      ...newEntry,
      [field]: montant,
      ...calculs
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.employe || !newEntry.periode || !newEntry.salaireBase) return;

    const entry: PaieEntry = {
      id: Date.now().toString(),
      date: newEntry.date || new Date(),
      reference: `PAIE-${format(new Date(), 'yyyy')}-${String(entries.length + 1).padStart(3, '0')}`,
      periode: newEntry.periode!,
      employe: newEntry.employe!,
      poste: newEntry.poste!,
      salaireBase: newEntry.salaireBase!,
      primes: newEntry.primes || 0,
      heuresSupp: newEntry.heuresSupp || 0,
      salaireBrut: newEntry.salaireBrut!,
      cotisationsCnps: newEntry.cotisationsCnps!,
      cotisationsCrtv: newEntry.cotisationsCrtv!,
      impotSalaire: newEntry.impotSalaire!,
      totalRetenues: newEntry.totalRetenues!,
      salaireNet: newEntry.salaireNet!,
      chargesPatronales: newEntry.chargesPatronales!,
      totalCharges: newEntry.totalCharges!,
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
      journalId: 'J-PAIE',
      date: (entry.date instanceof Date ? entry.date.toISOString().slice(0,10) : new Date().toISOString().slice(0,10)),
      piece: entry.reference,
      reference: entry.reference,
      libelle: ecrt.description,
      lignes,
    });
    setNewEntry({ date: new Date(), statut: 'brouillon' });
    setShowForm(false);
  };

  const generateEcritureComptable = (entry: PaieEntry) => {
    return {
      date: entry.date,
      reference: entry.reference,
      description: `Paie ${entry.periode} - ${entry.employe}`,
      lignes: [
        {
          compte: '661000',
          libelle: 'Salaires et traitements',
          debit: entry.salaireBrut,
          credit: 0
        },
        {
          compte: '664000',
          libelle: 'Charges sociales patronales',
          debit: entry.chargesPatronales,
          credit: 0
        },
        {
          compte: '421000',
          libelle: `Salaire net à payer - ${entry.employe}`,
          debit: 0,
          credit: entry.salaireNet
        },
        {
          compte: '431000',
          libelle: 'CNPS - Cotisations à payer',
          debit: 0,
          credit: entry.cotisationsCnps + (entry.chargesPatronales * 0.7)
        },
        {
          compte: '433000',
          libelle: 'CRTV - Cotisations à payer',
          debit: 0,
          credit: entry.cotisationsCrtv
        },
        {
          compte: '447000',
          libelle: 'Impôt sur salaire à payer',
          debit: 0,
          credit: entry.impotSalaire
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
      case 'paye':
        return <Badge className="bg-green-500">Payé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const getTotalSalaires = () => {
    return entries.reduce((sum, e) => sum + e.salaireNet, 0);
  };

  const getTotalCharges = () => {
    return entries.reduce((sum, e) => sum + e.totalCharges, 0);
  };

  const filteredEntries = entries.filter(entry =>
    (!companyFilter || entry.companyId === companyFilter) && (
      entry.employe.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.periode.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      {/* Statistiques de paie */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Employés Payés</p>
                <p className="text-xl font-bold">{entries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Salaires Net</p>
                <p className="text-xl font-bold text-green-600">
                  {getTotalSalaires().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Charges</p>
                <p className="text-xl font-bold text-orange-600">
                  {getTotalCharges().toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Coût Employeur</p>
                <p className="text-xl font-bold text-purple-600">
                  {getTotalCharges().toLocaleString('fr-FR')} XAF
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
          Nouvelle Paie
        </Button>
      </div>

      {/* Formulaire de saisie */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Nouvelle Fiche de Paie
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                  <Label htmlFor="periode">Période</Label>
                  <Select
                    value={newEntry.periode}
                    onValueChange={(value) => setNewEntry({ ...newEntry, periode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une période" />
                    </SelectTrigger>
                    <SelectContent>
                      {periodes.map((periode) => (
                        <SelectItem key={periode} value={periode}>
                          {periode}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="employe">Employé</Label>
                  <Select
                    value={newEntry.employe}
                    onValueChange={handleEmployeChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un employé" />
                    </SelectTrigger>
                    <SelectContent>
                      {employes.map((employe) => (
                        <SelectItem key={employe.nom} value={employe.nom}>
                          {employe.nom} - {employe.poste}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salaireBase">Salaire de Base</Label>
                  <Input
                    id="salaireBase"
                    type="number"
                    value={newEntry.salaireBase || ''}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="primes">Primes</Label>
                  <Input
                    id="primes"
                    type="number"
                    value={newEntry.primes || ''}
                    onChange={(e) => handleMontantChange('primes', e.target.value)}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="heuresSupp">Heures Supplémentaires</Label>
                  <Input
                    id="heuresSupp"
                    type="number"
                    value={newEntry.heuresSupp || ''}
                    onChange={(e) => handleMontantChange('heuresSupp', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Calculs automatiques */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <Label className="text-sm font-medium">Salaire Brut</Label>
                  <p className="text-lg font-bold">{newEntry.salaireBrut?.toLocaleString('fr-FR') || '0'} XAF</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Total Retenues</Label>
                  <p className="text-lg font-bold text-red-600">{newEntry.totalRetenues?.toLocaleString('fr-FR') || '0'} XAF</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Salaire Net</Label>
                  <p className="text-lg font-bold text-green-600">{newEntry.salaireNet?.toLocaleString('fr-FR') || '0'} XAF</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Charges Patronales</Label>
                  <p className="text-lg font-bold text-orange-600">{newEntry.chargesPatronales?.toLocaleString('fr-FR') || '0'} XAF</p>
                </div>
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

      {/* Tableau des fiches de paie */}
      <Card>
        <CardHeader>
          <CardTitle>Fiches de Paie</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Période</TableHead>
                <TableHead>Employé</TableHead>
                <TableHead>Poste</TableHead>
                <TableHead className="text-right">Salaire Brut</TableHead>
                <TableHead className="text-right">Retenues</TableHead>
                <TableHead className="text-right">Salaire Net</TableHead>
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
                  <TableCell>{entry.periode}</TableCell>
                  <TableCell>{entry.employe}</TableCell>
                  <TableCell>{entry.poste}</TableCell>
                  <TableCell className="text-right">
                    {entry.salaireBrut.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right text-red-600">
                    -{entry.totalRetenues.toLocaleString('fr-FR')} XAF
                  </TableCell>
                  <TableCell className="text-right font-medium text-green-600">
                    {entry.salaireNet.toLocaleString('fr-FR')} XAF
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

export default JournalPaie;
