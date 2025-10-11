import React, { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FileText,
  Download,
  Eye,
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calculator,
  Users,
  Building,
  CreditCard,
  Wallet,
  Receipt,
  ShoppingCart,
  Plus,
  Edit,
  Copy,
  Star,
  Filter,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'financial' | 'operational' | 'compliance' | 'custom';
  type: 'table' | 'chart' | 'summary';
  icon: React.ReactNode;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'on-demand';
  lastGenerated?: Date;
  isFavorite: boolean;
  parameters: ReportParameter[];
  preview?: any;
}

interface ReportParameter {
  id: string;
  name: string;
  label: string;
  type: 'date' | 'date-range' | 'select' | 'number' | 'text';
  required: boolean;
  options?: { value: string; label: string }[];
  defaultValue?: any;
}

const ReportTemplates = () => {
  const [templates, setTemplates] = useState<ReportTemplate[]>([
    {
      id: '1',
      name: 'Bilan Comptable',
      description: 'État de la situation financière à une date donnée',
      category: 'financial',
      type: 'table',
      icon: <Building className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: true,
      parameters: [
        { id: '1', name: 'date', label: 'Date de clôture', type: 'date', required: true, defaultValue: new Date() },
        { id: '2', name: 'format', label: 'Format', type: 'select', required: false, options: [
          { value: 'standard', label: 'Standard' },
          { value: 'simplified', label: 'Simplifié' }
        ], defaultValue: 'standard' }
      ]
    },
    {
      id: '2',
      name: 'Compte de Résultat',
      description: 'Résultat de l\'exercice et évolution des charges/produits',
      category: 'financial',
      type: 'table',
      icon: <TrendingUp className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: true,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'comparison', label: 'Comparaison', type: 'select', required: false, options: [
          { value: 'previous', label: 'Période précédente' },
          { value: 'budget', label: 'Budget' }
        ] }
      ]
    },
    {
      id: '3',
      name: 'Journal des Ventes',
      description: 'Détail des ventes par période avec analyse des clients',
      category: 'operational',
      type: 'table',
      icon: <Receipt className="h-5 w-5" />,
      frequency: 'daily',
      lastGenerated: new Date(2024, 0, 20),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'client', label: 'Client', type: 'select', required: false, options: [
          { value: 'all', label: 'Tous les clients' },
          { value: 'top10', label: 'Top 10 clients' }
        ] }
      ]
    },
    {
      id: '4',
      name: 'Journal des Achats',
      description: 'Analyse des achats par fournisseur et catégorie',
      category: 'operational',
      type: 'table',
      icon: <ShoppingCart className="h-5 w-5" />,
      frequency: 'weekly',
      lastGenerated: new Date(2024, 0, 19),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'supplier', label: 'Fournisseur', type: 'select', required: false }
      ]
    },
    {
      id: '5',
      name: 'Mouvements de Caisse',
      description: 'Suivi des entrées et sorties de caisse',
      category: 'operational',
      type: 'chart',
      icon: <Wallet className="h-5 w-5" />,
      frequency: 'daily',
      lastGenerated: new Date(2024, 0, 20),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'chartType', label: 'Type de graphique', type: 'select', required: false, options: [
          { value: 'bar', label: 'Barres' },
          { value: 'line', label: 'Ligne' },
          { value: 'pie', label: 'Circulaire' }
        ], defaultValue: 'bar' }
      ]
    },
    {
      id: '6',
      name: 'Mouvements Bancaires',
      description: 'Analyse des opérations bancaires par compte',
      category: 'operational',
      type: 'chart',
      icon: <CreditCard className="h-5 w-5" />,
      frequency: 'weekly',
      lastGenerated: new Date(2024, 0, 19),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'account', label: 'Compte bancaire', type: 'select', required: false }
      ]
    },
    {
      id: '7',
      name: 'Journal de Paie',
      description: 'Détail des salaires et charges sociales',
      category: 'operational',
      type: 'table',
      icon: <Users className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'employee', label: 'Employé', type: 'select', required: false }
      ]
    },
    {
      id: '8',
      name: 'Grand Livre',
      description: 'Mouvements détaillés par compte comptable',
      category: 'financial',
      type: 'table',
      icon: <FileText className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: true,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'account', label: 'Compte', type: 'select', required: false },
        { id: '3', name: 'level', label: 'Niveau de détail', type: 'select', required: false, options: [
          { value: 'summary', label: 'Résumé' },
          { value: 'detailed', label: 'Détaillé' }
        ], defaultValue: 'summary' }
      ]
    },
    {
      id: '9',
      name: 'Balance des Comptes',
      description: 'Balance générale avec soldes débiteurs et créditeurs',
      category: 'financial',
      type: 'table',
      icon: <Calculator className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: true,
      parameters: [
        { id: '1', name: 'date', label: 'Date de clôture', type: 'date', required: true, defaultValue: new Date() },
        { id: '2', name: 'format', label: 'Format', type: 'select', required: false, options: [
          { value: 'standard', label: 'Standard' },
          { value: 'aged', label: 'Avec échéances' }
        ], defaultValue: 'standard' }
      ]
    },
    {
      id: '10',
      name: 'Analyse des Écarts',
      description: 'Comparaison budget vs réalisé avec analyse des écarts',
      category: 'financial',
      type: 'chart',
      icon: <BarChart3 className="h-5 w-5" />,
      frequency: 'monthly',
      lastGenerated: new Date(2024, 0, 31),
      isFavorite: false,
      parameters: [
        { id: '1', name: 'period', label: 'Période', type: 'date-range', required: true },
        { id: '2', name: 'category', label: 'Catégorie', type: 'select', required: false, options: [
          { value: 'all', label: 'Toutes' },
          { value: 'revenue', label: 'Produits' },
          { value: 'expenses', label: 'Charges' }
        ] }
      ]
    }
  ]);

  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFavorites, setShowFavorites] = useState(false);

  const categories = [
    { value: 'all', label: 'Tous', icon: <FileText className="h-4 w-4" /> },
    { value: 'financial', label: 'Financiers', icon: <DollarSign className="h-4 w-4" /> },
    { value: 'operational', label: 'Opérationnels', icon: <TrendingUp className="h-4 w-4" /> },
    { value: 'compliance', label: 'Conformité', icon: <Building className="h-4 w-4" /> },
    { value: 'custom', label: 'Personnalisés', icon: <Plus className="h-4 w-4" /> }
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = !searchTerm || 
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesFavorites = !showFavorites || template.isFavorite;

    return matchesSearch && matchesCategory && matchesFavorites;
  });

  const generateReport = (template: ReportTemplate) => {
    console.log('Génération du rapport:', template.name);
    // Ici, vous intégreriez avec votre API pour générer le rapport
  };

  const exportReport = (template: ReportTemplate, format: 'pdf' | 'excel' | 'csv') => {
    console.log(`Export du rapport ${template.name} en format ${format}`);
    // Ici, vous intégreriez avec votre API pour exporter le rapport
  };

  const toggleFavorite = (templateId: string) => {
    setTemplates(prev => prev.map(template => 
      template.id === templateId 
        ? { ...template, isFavorite: !template.isFavorite }
        : template
    ));
  };

  const duplicateTemplate = (template: ReportTemplate) => {
    const newTemplate: ReportTemplate = {
      ...template,
      id: Date.now().toString(),
      name: `${template.name} (Copie)`,
      isFavorite: false,
      lastGenerated: undefined
    };
    setTemplates(prev => [...prev, newTemplate]);
  };

  const getCategoryBadge = (category: string) => {
    const categoryInfo = categories.find(c => c.value === category);
    return (
      <Badge variant="outline" className="flex items-center gap-1">
        {categoryInfo?.icon}
        {categoryInfo?.label}
      </Badge>
    );
  };

  const getFrequencyBadge = (frequency: string) => {
    const colors = {
      daily: 'bg-blue-100 text-blue-800',
      weekly: 'bg-green-100 text-green-800',
      monthly: 'bg-purple-100 text-purple-800',
      quarterly: 'bg-orange-100 text-orange-800',
      yearly: 'bg-red-100 text-red-800',
      'on-demand': 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge className={colors[frequency as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {frequency === 'on-demand' ? 'À la demande' : 
         frequency === 'daily' ? 'Quotidien' :
         frequency === 'weekly' ? 'Hebdomadaire' :
         frequency === 'monthly' ? 'Mensuel' :
         frequency === 'quarterly' ? 'Trimestriel' :
         frequency === 'yearly' ? 'Annuel' : frequency}
      </Badge>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Modèles de Rapports</h1>
          <p className="text-muted-foreground">
            Rapports prédéfinis pour l'analyse comptable et financière
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Plus className="h-4 w-4" />
            Créer un modèle
          </Button>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un rapport..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                <div className="flex items-center gap-2">
                  {category.icon}
                  {category.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={showFavorites ? "default" : "outline"}
          onClick={() => setShowFavorites(!showFavorites)}
          className="gap-2"
        >
          <Star className="h-4 w-4" />
          Favoris
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Modèles</p>
                <p className="text-xl font-bold">{templates.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Star className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Favoris</p>
                <p className="text-xl font-bold">{templates.filter(t => t.isFavorite).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Financiers</p>
                <p className="text-xl font-bold">{templates.filter(t => t.category === 'financial').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Opérationnels</p>
                <p className="text-xl font-bold">{templates.filter(t => t.category === 'operational').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grille des modèles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <div className="text-blue-600">
                      {template.icon}
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleFavorite(template.id)}
                >
                  <Star className={cn(
                    "h-4 w-4",
                    template.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-gray-400"
                  )} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {getCategoryBadge(template.category)}
                  {getFrequencyBadge(template.frequency)}
                </div>

                {template.lastGenerated && (
                  <div className="text-sm text-muted-foreground">
                    Dernière génération: {format(template.lastGenerated, 'dd/MM/yyyy', { locale: fr })}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => generateReport(template)}
                    className="flex-1"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Générer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => exportReport(template, 'pdf')}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => duplicateTemplate(template)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">Aucun rapport trouvé</h3>
          <p className="text-muted-foreground">
            Aucun modèle de rapport ne correspond à vos critères de recherche
          </p>
        </div>
      )}
    </div>
  );
};

export default ReportTemplates;
