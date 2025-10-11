import React, { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  PlusIcon,
  SaveIcon,
  DownloadIcon,
  EyeIcon,
  SettingsIcon,
  BarChart3Icon,
  TableIcon,
  PieChartIcon,
  CalendarIcon,
  FilterIcon,
  FileTextIcon,
  TrashIcon,
  EditIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

interface ReportField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'currency';
  source: string;
  format?: string;
  visible: boolean;
  order: number;
}

interface ReportFilter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'between' | 'greater' | 'less';
  value: string | [string, string];
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  type: 'table' | 'chart' | 'summary';
  fields: ReportField[];
  filters: ReportFilter[];
  groupBy?: string;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
  dateRange: {
    start: Date;
    end: Date;
  };
  chartType?: 'bar' | 'line' | 'pie' | 'area';
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReportBuilder = () => {
  const [templates, setTemplates] = useState<ReportTemplate[]>([
    {
      id: '1',
      name: 'Rapport des Ventes Mensuelles',
      description: 'Analyse des ventes par mois avec détails des clients',
      type: 'chart',
      fields: [
        { id: '1', name: 'date', label: 'Date', type: 'date', source: 'ventes', visible: true, order: 1 },
        { id: '2', name: 'client', label: 'Client', type: 'text', source: 'ventes', visible: true, order: 2 },
        { id: '3', name: 'montant', label: 'Montant', type: 'currency', source: 'ventes', visible: true, order: 3 }
      ],
      filters: [],
      sortBy: 'date',
      sortOrder: 'desc',
      dateRange: {
        start: new Date(2024, 0, 1),
        end: new Date(2024, 11, 31)
      },
      chartType: 'bar',
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);

  const [currentTemplate, setCurrentTemplate] = useState<Partial<ReportTemplate>>({
    name: '',
    description: '',
    type: 'table',
    fields: [],
    filters: [],
    sortOrder: 'desc',
    dateRange: {
      start: new Date(),
      end: new Date()
    },
    isPublic: false
  });

  const [activeTab, setActiveTab] = useState('templates');
  const [showBuilder, setShowBuilder] = useState(false);

  const availableFields = [
    { name: 'date', label: 'Date', type: 'date', source: 'ventes' },
    { name: 'client', label: 'Client', type: 'text', source: 'ventes' },
    { name: 'montant', label: 'Montant', type: 'currency', source: 'ventes' },
    { name: 'fournisseur', label: 'Fournisseur', type: 'text', source: 'achats' },
    { name: 'montant_achat', label: 'Montant Achat', type: 'currency', source: 'achats' },
    { name: 'compte', label: 'Compte', type: 'text', source: 'comptabilite' },
    { name: 'debit', label: 'Débit', type: 'currency', source: 'comptabilite' },
    { name: 'credit', label: 'Crédit', type: 'currency', source: 'comptabilite' },
    { name: 'employe', label: 'Employé', type: 'text', source: 'paie' },
    { name: 'salaire', label: 'Salaire', type: 'currency', source: 'paie' }
  ];

  const chartTypes = [
    { value: 'bar', label: 'Graphique en barres', icon: <BarChart3Icon className="h-4 w-4" /> },
    { value: 'line', label: 'Graphique linéaire', icon: <BarChart3Icon className="h-4 w-4" /> },
    { value: 'pie', label: 'Graphique circulaire', icon: <PieChartIcon className="h-4 w-4" /> },
    { value: 'area', label: 'Graphique en aires', icon: <BarChart3Icon className="h-4 w-4" /> }
  ];

  const addField = (field: any) => {
    const newField: ReportField = {
      id: Date.now().toString(),
      name: field.name,
      label: field.label,
      type: field.type,
      source: field.source,
      visible: true,
      order: (currentTemplate.fields?.length || 0) + 1
    };

    setCurrentTemplate({
      ...currentTemplate,
      fields: [...(currentTemplate.fields || []), newField]
    });
  };

  const removeField = (fieldId: string) => {
    setCurrentTemplate({
      ...currentTemplate,
      fields: currentTemplate.fields?.filter(f => f.id !== fieldId)
    });
  };

  const toggleFieldVisibility = (fieldId: string) => {
    setCurrentTemplate({
      ...currentTemplate,
      fields: currentTemplate.fields?.map(f => 
        f.id === fieldId ? { ...f, visible: !f.visible } : f
      )
    });
  };

  const addFilter = () => {
    const newFilter: ReportFilter = {
      id: Date.now().toString(),
      field: '',
      operator: 'equals',
      value: ''
    };

    setCurrentTemplate({
      ...currentTemplate,
      filters: [...(currentTemplate.filters || []), newFilter]
    });
  };

  const removeFilter = (filterId: string) => {
    setCurrentTemplate({
      ...currentTemplate,
      filters: currentTemplate.filters?.filter(f => f.id !== filterId)
    });
  };

  const saveTemplate = () => {
    if (!currentTemplate.name) return;

    const template: ReportTemplate = {
      id: Date.now().toString(),
      name: currentTemplate.name,
      description: currentTemplate.description || '',
      type: currentTemplate.type as 'table' | 'chart' | 'summary',
      fields: currentTemplate.fields || [],
      filters: currentTemplate.filters || [],
      sortBy: currentTemplate.sortBy,
      sortOrder: currentTemplate.sortOrder as 'asc' | 'desc',
      dateRange: currentTemplate.dateRange || { start: new Date(), end: new Date() },
      chartType: currentTemplate.chartType,
      isPublic: currentTemplate.isPublic || false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setTemplates([...templates, template]);
    setCurrentTemplate({
      name: '',
      description: '',
      type: 'table',
      fields: [],
      filters: [],
      sortOrder: 'desc',
      dateRange: { start: new Date(), end: new Date() },
      isPublic: false
    });
    setShowBuilder(false);
  };

  const generateReport = (template: ReportTemplate) => {
    // Simulation de génération de rapport
    console.log('Génération du rapport:', template);
    // Ici, vous intégreriez avec votre API pour générer le rapport réel
  };

  const exportReport = (template: ReportTemplate, format: 'pdf' | 'excel' | 'csv') => {
    console.log(`Export du rapport ${template.name} en format ${format}`);
    // Ici, vous intégreriez avec votre API pour exporter le rapport
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Générateur de Rapports</h1>
          <p className="text-muted-foreground">
            Créez et personnalisez vos rapports comptables
          </p>
        </div>
        <Button onClick={() => setShowBuilder(true)} className="gap-2">
          <PlusIcon className="h-4 w-4" />
          Nouveau Rapport
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="templates">Mes Rapports</TabsTrigger>
          <TabsTrigger value="templates-public">Rapports Publics</TabsTrigger>
          <TabsTrigger value="builder">Créateur</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => generateReport(template)}>
                        <EyeIcon className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => exportReport(template, 'pdf')}>
                        <DownloadIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {template.type === 'table' ? <TableIcon className="h-3 w-3 mr-1" /> : 
                         template.type === 'chart' ? <BarChart3Icon className="h-3 w-3 mr-1" /> :
                         <FileTextIcon className="h-3 w-3 mr-1" />}
                        {template.type}
                      </Badge>
                      {template.isPublic && <Badge variant="secondary">Public</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {template.fields.length} champs • Modifié le {format(template.updatedAt, 'dd/MM/yyyy', { locale: fr })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="templates-public" className="mt-6">
          <div className="text-center py-12">
            <FileTextIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Rapports Publics</h3>
            <p className="text-muted-foreground">
              Aucun rapport public disponible pour le moment
            </p>
          </div>
        </TabsContent>

        <TabsContent value="builder" className="mt-6">
          {showBuilder ? (
            <Card>
              <CardHeader>
                <CardTitle>Créer un Nouveau Rapport</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Informations de base */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="report-name">Nom du rapport</Label>
                    <Input
                      id="report-name"
                      value={currentTemplate.name || ''}
                      onChange={(e) => setCurrentTemplate({ ...currentTemplate, name: e.target.value })}
                      placeholder="Ex: Rapport des ventes mensuelles"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="report-type">Type de rapport</Label>
                    <Select
                      value={currentTemplate.type}
                      onValueChange={(value) => setCurrentTemplate({ ...currentTemplate, type: value as any })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="table">Tableau</SelectItem>
                        <SelectItem value="chart">Graphique</SelectItem>
                        <SelectItem value="summary">Résumé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="report-description">Description</Label>
                  <Textarea
                    id="report-description"
                    value={currentTemplate.description || ''}
                    onChange={(e) => setCurrentTemplate({ ...currentTemplate, description: e.target.value })}
                    placeholder="Description du rapport..."
                  />
                </div>

                {/* Période */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date de début</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {currentTemplate.dateRange?.start ? 
                            format(currentTemplate.dateRange.start, "dd/MM/yyyy", { locale: fr }) : 
                            "Sélectionner"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={currentTemplate.dateRange?.start}
                          onSelect={(date) => setCurrentTemplate({
                            ...currentTemplate,
                            dateRange: { ...currentTemplate.dateRange!, start: date || new Date() }
                          })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Date de fin</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {currentTemplate.dateRange?.end ? 
                            format(currentTemplate.dateRange.end, "dd/MM/yyyy", { locale: fr }) : 
                            "Sélectionner"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={currentTemplate.dateRange?.end}
                          onSelect={(date) => setCurrentTemplate({
                            ...currentTemplate,
                            dateRange: { ...currentTemplate.dateRange!, end: date || new Date() }
                          })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Type de graphique */}
                {currentTemplate.type === 'chart' && (
                  <div className="space-y-2">
                    <Label>Type de graphique</Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {chartTypes.map((type) => (
                        <Button
                          key={type.value}
                          variant={currentTemplate.chartType === type.value ? "default" : "outline"}
                          className="justify-start gap-2"
                          onClick={() => setCurrentTemplate({ ...currentTemplate, chartType: type.value as any })}
                        >
                          {type.icon}
                          {type.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Champs */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Champs du rapport</h3>
                    <Button variant="outline" size="sm" onClick={() => setActiveTab('fields')}>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Ajouter un champ
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {currentTemplate.fields?.map((field) => (
                      <div key={field.id} className="flex items-center gap-2 p-3 border rounded-lg">
                        <Checkbox
                          checked={field.visible}
                          onCheckedChange={() => toggleFieldVisibility(field.id)}
                        />
                        <div className="flex-1">
                          <span className="font-medium">{field.label}</span>
                          <span className="text-sm text-muted-foreground ml-2">({field.source})</span>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => removeField(field.id)}>
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Filtres */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Filtres</h3>
                    <Button variant="outline" size="sm" onClick={addFilter}>
                      <PlusIcon className="h-4 w-4 mr-2" />
                      Ajouter un filtre
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {currentTemplate.filters?.map((filter) => (
                      <div key={filter.id} className="flex items-center gap-2 p-3 border rounded-lg">
                        <Select
                          value={filter.field}
                          onValueChange={(value) => setCurrentTemplate({
                            ...currentTemplate,
                            filters: currentTemplate.filters?.map(f => 
                              f.id === filter.id ? { ...f, field: value } : f
                            )
                          })}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue placeholder="Champ" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableFields.map((field) => (
                              <SelectItem key={field.name} value={field.name}>
                                {field.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select
                          value={filter.operator}
                          onValueChange={(value) => setCurrentTemplate({
                            ...currentTemplate,
                            filters: currentTemplate.filters?.map(f => 
                              f.id === filter.id ? { ...f, operator: value as any } : f
                            )
                          })}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="equals">Égal à</SelectItem>
                            <SelectItem value="contains">Contient</SelectItem>
                            <SelectItem value="between">Entre</SelectItem>
                            <SelectItem value="greater">Supérieur à</SelectItem>
                            <SelectItem value="less">Inférieur à</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                          className="flex-1"
                          value={typeof filter.value === 'string' ? filter.value : ''}
                          onChange={(e) => setCurrentTemplate({
                            ...currentTemplate,
                            filters: currentTemplate.filters?.map(f => 
                              f.id === filter.id ? { ...f, value: e.target.value } : f
                            )
                          })}
                          placeholder="Valeur"
                        />
                        <Button size="sm" variant="ghost" onClick={() => removeFilter(filter.id)}>
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4">
                  <Button onClick={saveTemplate} className="gap-2">
                    <SaveIcon className="h-4 w-4" />
                    Sauvegarder
                  </Button>
                  <Button variant="outline" onClick={() => setShowBuilder(false)}>
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-12">
              <SettingsIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Créateur de Rapports</h3>
              <p className="text-muted-foreground mb-4">
                Créez des rapports personnalisés avec des graphiques et des tableaux
              </p>
              <Button onClick={() => setShowBuilder(true)}>
                Commencer
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportBuilder;
