import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Download,
  Upload,
  FileText,
  Database,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings,
  Search,
  FileSpreadsheet,
  FileJson,
  FileText as FileCsv,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";

interface ImportExportEntry {
  id: string;
  name: string;
  description: string;
  type: "import" | "export";
  format: "excel" | "csv" | "json" | "xml" | "pdf";
  status: "completed" | "in_progress" | "failed" | "scheduled";
  createdAt: Date;
  createdBy: string;
  fileSize: number;
  recordCount: number;
  duration: number;
  sourcePath?: string;
  destinationPath?: string;
  errorMessage?: string;
  mapping?: ImportMapping;
  validation?: ValidationResult;
  tags?: string[];
  fiscalPeriod: string;
  isAutomatic: boolean;
}

interface ImportMapping {
  sourceColumns: string[];
  targetColumns: string[];
  mappingRules: { [key: string]: string };
  transformations: { [key: string]: string };
  validationRules: { [key: string]: string };
}

interface ValidationResult {
  totalRecords: number;
  validRecords: number;
  invalidRecords: number;
  warnings: number;
  errors: ValidationError[];
}

interface ValidationError {
  row: number;
  column: string;
  message: string;
  severity: "error" | "warning";
}

interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  format: "excel" | "csv" | "json" | "xml" | "pdf";
  tables: string[];
  columns: { [table: string]: string[] };
  filters: { [table: string]: any };
  grouping?: string[];
  sorting?: { column: string; direction: "asc" | "desc" }[];
  formatting?: any;
  isDefault: boolean;
}

interface DataImportExportProps {
  entries?: ImportExportEntry[];
  templates?: ExportTemplate[];
  onImportData?: (config: any) => void;
  onExportData?: (config: any) => void;
  onDeleteEntry?: (entryId: string) => void;
  onCreateTemplate?: (template: ExportTemplate) => void;
}

const DataImportExport = ({
  entries = [],
  templates = [],
  onImportData,
  onExportData,
  onDeleteEntry,
  onCreateTemplate,
}: DataImportExportProps) => {
  const [activeTab, setActiveTab] = useState("import");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ImportExportEntry | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [exportProgress, setExportProgress] = useState(0);
  const [isImportInProgress, setIsImportInProgress] = useState(false);
  const [isExportInProgress, setIsExportInProgress] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    type: "all",
    format: "all",
    status: "all",
    period: "all",
  });

  const { toast } = useToast();

  // Mock data for demonstration
  const mockEntries: ImportExportEntry[] =
    entries.length > 0
      ? entries
      : [
          {
            id: "1",
            name: "Import clients depuis Excel",
            description: "Import de la liste des clients depuis le fichier Excel fourni par le commercial",
            type: "import",
            format: "excel",
            status: "completed",
            createdAt: new Date(2024, 0, 15, 10, 30),
            createdBy: "Marie Comptable",
            fileSize: 2500000, // 2.5 MB
            recordCount: 1250,
            duration: 180, // 3 minutes
            sourcePath: "/uploads/clients_2024.xlsx",
            mapping: {
              sourceColumns: ["Nom", "Adresse", "Téléphone", "Email", "RCCM"],
              targetColumns: ["name", "address", "phone", "email", "rccm"],
              mappingRules: {
                "Nom": "name",
                "Adresse": "address",
                "Téléphone": "phone",
                "Email": "email",
                "RCCM": "rccm"
              },
              transformations: {
                "phone": "format_phone",
                "email": "lowercase"
              },
              validationRules: {
                "name": "required",
                "email": "email_format",
                "rccm": "rccm_format"
              }
            },
            validation: {
              totalRecords: 1250,
              validRecords: 1235,
              invalidRecords: 15,
              warnings: 25,
              errors: [
                { row: 45, column: "email", message: "Format email invalide", severity: "error" },
                { row: 123, column: "rccm", message: "Numéro RCCM manquant", severity: "error" }
              ]
            },
            tags: ["clients", "commercial", "excel"],
            fiscalPeriod: "2024",
            isAutomatic: false,
          },
          {
            id: "2",
            name: "Export journal des ventes - Janvier 2024",
            description: "Export du journal des ventes pour la déclaration TVA mensuelle",
            type: "export",
            format: "csv",
            status: "completed",
            createdAt: new Date(2024, 1, 1, 8, 0),
            createdBy: "Système Auto",
            fileSize: 850000, // 850 KB
            recordCount: 3200,
            duration: 45,
            destinationPath: "/exports/journal_ventes_janvier_2024.csv",
            tags: ["ventes", "tva", "mensuel"],
            fiscalPeriod: "2024",
            isAutomatic: true,
          },
          {
            id: "3",
            name: "Import écritures comptables",
            description: "Import des écritures depuis le système de gestion commercial",
            type: "import",
            format: "json",
            status: "in_progress",
            createdAt: new Date(),
            createdBy: "Paul Intégrateur",
            fileSize: 0,
            recordCount: 0,
            duration: 0,
            sourcePath: "/uploads/ecritures_commerciales.json",
            tags: ["écritures", "commercial", "json"],
            fiscalPeriod: "2024",
            isAutomatic: false,
          },
          {
            id: "4",
            name: "Export balance générale - Décembre 2023",
            description: "Export de la balance générale pour audit externe",
            type: "export",
            format: "excel",
            status: "failed",
            createdAt: new Date(2023, 11, 31, 16, 30),
            createdBy: "Sophie Audit",
            fileSize: 0,
            recordCount: 0,
            duration: 0,
            errorMessage: "Erreur de génération du fichier Excel - Mémoire insuffisante",
            tags: ["balance", "audit", "excel"],
            fiscalPeriod: "2023",
            isAutomatic: false,
          },
        ];

  const mockTemplates: ExportTemplate[] =
    templates.length > 0
      ? templates
      : [
          {
            id: "1",
            name: "Journal des ventes - Format TVA",
            description: "Export du journal des ventes au format requis pour la déclaration TVA",
            format: "csv",
            tables: ["journal_entries", "invoices"],
            columns: {
              journal_entries: ["date", "reference", "description", "debit_amount", "credit_amount"],
              invoices: ["invoice_number", "client_name", "amount_ht", "tva_amount", "amount_ttc"]
            },
            filters: {
              journal_entries: { account_type: "sales" },
              invoices: { status: "paid" }
            },
            grouping: ["date"],
            sorting: [{ column: "date", direction: "asc" }],
            isDefault: true,
          },
          {
            id: "2",
            name: "Balance générale - Format OHADA",
            description: "Export de la balance générale selon le format SYSCOHADA",
            format: "excel",
            tables: ["accounts", "journal_entries"],
            columns: {
              accounts: ["account_number", "account_name", "account_type"],
              journal_entries: ["date", "account", "debit_amount", "credit_amount", "balance"]
            },
            filters: {},
            grouping: ["account_number"],
            sorting: [{ column: "account_number", direction: "asc" }],
            isDefault: true,
          },
          {
            id: "3",
            name: "Liste des clients - Format commercial",
            description: "Export de la liste des clients pour l'équipe commerciale",
            format: "excel",
            tables: ["clients"],
            columns: {
              clients: ["name", "address", "phone", "email", "rccm", "credit_limit", "outstanding_balance"]
            },
            filters: {
              clients: { status: "active" }
            },
            sorting: [{ column: "name", direction: "asc" }],
            isDefault: false,
          },
        ];

  // Filter entries based on search and filters
  const filteredEntries = mockEntries.filter((entry) => {
    const matchesSearch =
      !searchTerm ||
      entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.createdBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filters.type === "all" || entry.type === filters.type;
    const matchesFormat = filters.format === "all" || entry.format === filters.format;
    const matchesStatus = filters.status === "all" || entry.status === filters.status;
    const matchesPeriod = filters.period === "all" || entry.fiscalPeriod === filters.period;

    return matchesSearch && matchesType && matchesFormat && matchesStatus && matchesPeriod;
  });

  const handleImportData = () => {
    setIsImportInProgress(true);
    setImportProgress(0);
    
    // Simulate import progress
    const interval = setInterval(() => {
      setImportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsImportInProgress(false);
          toast({
            title: "Import terminé",
            description: "Les données ont été importées avec succès.",
          });
          return 100;
        }
        return prev + 12;
      });
    }, 400);

    setImportDialogOpen(false);
  };

  const handleExportData = () => {
    setIsExportInProgress(true);
    setExportProgress(0);
    
    // Simulate export progress
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExportInProgress(false);
          toast({
            title: "Export terminé",
            description: "Le fichier a été généré et téléchargé avec succès.",
          });
          return 100;
        }
        return prev + 15;
      });
    }, 300);

    setExportDialogOpen(false);
  };

  const handleDeleteEntry = () => {
    if (!selectedEntry) return;
    
    onDeleteEntry?.(selectedEntry.id);
    toast({
      title: "Entrée supprimée",
      description: "L'entrée d'import/export a été supprimée.",
      variant: "destructive",
    });
    setDeleteDialogOpen(false);
    setSelectedEntry(null);
  };

  const getStatusBadge = (status: ImportExportEntry["status"]) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Terminé
          </Badge>
        );
      case "in_progress":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-300">
            <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
            En cours
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Échec
          </Badge>
        );
      case "scheduled":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Calendar className="w-3 h-3 mr-1" />
            Programmé
          </Badge>
        );
    }
  };

  const getTypeBadge = (type: ImportExportEntry["type"]) => {
    switch (type) {
      case "import":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Upload className="w-3 h-3 mr-1" />
            Import
          </Badge>
        );
      case "export":
        return (
          <Badge className="bg-purple-100 text-purple-800">
            <Download className="w-3 h-3 mr-1" />
            Export
          </Badge>
        );
    }
  };

  const getFormatIcon = (format: ImportExportEntry["format"]) => {
    switch (format) {
      case "excel":
        return <FileSpreadsheet className="w-4 h-4 text-green-600" />;
      case "csv":
        return <FileCsv className="w-4 h-4 text-blue-600" />;
      case "json":
        return <FileJson className="w-4 h-4 text-orange-600" />;
      case "xml":
        return <FileText className="w-4 h-4 text-purple-600" />;
      case "pdf":
        return <FileText className="w-4 h-4 text-red-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    if (seconds === 0) return "0s";
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  };

  const resetFilters = () => {
    setFilters({
      type: "all",
      format: "all",
      status: "all",
      period: "all",
    });
    setSearchTerm("");
  };

  // Calculate statistics
  const stats = {
    totalEntries: mockEntries.length,
    imports: mockEntries.filter(e => e.type === "import").length,
    exports: mockEntries.filter(e => e.type === "export").length,
    completed: mockEntries.filter(e => e.status === "completed").length,
    failed: mockEntries.filter(e => e.status === "failed").length,
    totalRecords: mockEntries.filter(e => e.status === "completed").reduce((sum, e) => sum + e.recordCount, 0),
  };

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Database className="h-8 w-8 text-blue-600" />
            Import & Export de Données
          </h1>
          <p className="text-gray-600 mt-2">
            Gestion des imports et exports de données comptables selon les normes OHADA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setImportDialogOpen(true)}
            variant="outline"
            className="text-blue-600 border-blue-300 hover:bg-blue-50"
          >
            <Upload className="h-4 w-4 mr-2" />
            Importer
          </Button>
          <Button
            onClick={() => setExportDialogOpen(true)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Progress Indicators */}
      {(isImportInProgress || isExportInProgress) && (
        <Alert>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <AlertTitle>
            {isImportInProgress ? "Import en cours..." : "Export en cours..."}
          </AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <Progress value={isImportInProgress ? importProgress : exportProgress} />
              <p className="text-sm">
                {isImportInProgress ? importProgress : exportProgress}% terminé
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalEntries}
                </p>
              </div>
              <Database className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Imports</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.imports}
                </p>
              </div>
              <Upload className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Exports</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.exports}
                </p>
              </div>
              <Download className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Réussis</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.completed}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Échecs</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.failed}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Enregistrements</p>
                <p className="text-lg font-bold text-orange-600">
                  {stats.totalRecords.toLocaleString()}
                </p>
              </div>
              <FileText className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-auto grid-cols-3">
          <TabsTrigger value="import">
            Imports ({stats.imports})
          </TabsTrigger>
          <TabsTrigger value="export">
            Exports ({stats.exports})
          </TabsTrigger>
          <TabsTrigger value="templates">
            Modèles ({mockTemplates.length})
          </TabsTrigger>
        </TabsList>

        {/* Import Tab */}
        <TabsContent value="import">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  Historique des imports
                  <Badge variant="secondary">{filteredEntries.filter(e => e.type === "import").length}</Badge>
                </CardTitle>
                <Button
                  onClick={() => setImportDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Nouvel import
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Format Filter */}
                <Select value={filters.format} onValueChange={(value) => setFilters(prev => ({ ...prev, format: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les formats</SelectItem>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="xml">XML</SelectItem>
                  </SelectContent>
                </Select>

                {/* Status Filter */}
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="completed">Terminé</SelectItem>
                    <SelectItem value="in_progress">En cours</SelectItem>
                    <SelectItem value="failed">Échec</SelectItem>
                    <SelectItem value="scheduled">Programmé</SelectItem>
                  </SelectContent>
                </Select>

                {/* Period Filter */}
                <Select value={filters.period} onValueChange={(value) => setFilters(prev => ({ ...prev, period: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Période" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les périodes</SelectItem>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>

                {/* Reset Button */}
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>

              {/* Import Entries Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Enregistrements</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead>Durée</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntries.filter(e => e.type === "import").length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Upload className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">Aucun import trouvé</p>
                            <Button variant="outline" onClick={resetFilters}>
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredEntries.filter(e => e.type === "import").map((entry) => (
                        <TableRow key={entry.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{entry.name}</div>
                              <div className="text-xs text-gray-500 max-w-[200px] truncate">
                                {entry.description}
                              </div>
                              {entry.tags && entry.tags.length > 0 && (
                                <div className="flex gap-1">
                                  {entry.tags.slice(0, 2).map((tag, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getFormatIcon(entry.format)}
                              <span className="uppercase">{entry.format}</span>
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(entry.status)}</TableCell>
                          <TableCell>
                            <div className="text-right">
                              <div className="font-medium">
                                {entry.recordCount.toLocaleString()}
                              </div>
                              {entry.validation && (
                                <div className="text-xs text-gray-500">
                                  {entry.validation.invalidRecords > 0 && (
                                    <span className="text-red-600">
                                      {entry.validation.invalidRecords} erreurs
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-right font-medium">
                              {formatFileSize(entry.fileSize)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{format(entry.createdAt, "dd/MM/yyyy")}</div>
                              <div className="text-xs text-gray-500">
                                {format(entry.createdAt, "HH:mm")}
                              </div>
                              <div className="text-xs text-gray-500">
                                par {entry.createdBy}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {entry.duration > 0 ? formatDuration(entry.duration) : "-"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {entry.status === "completed" && entry.validation && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-blue-600 border-blue-300 hover:bg-blue-50"
                                  title="Voir validation"
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                              )}
                              {entry.status === "failed" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-orange-600 border-orange-300 hover:bg-orange-50"
                                  title="Réessayer"
                                >
                                  <RefreshCw className="h-3 w-3" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => {
                                  setSelectedEntry(entry);
                                  setDeleteDialogOpen(true);
                                }}
                                title="Supprimer"
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Export Tab */}
        <TabsContent value="export">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5 text-purple-600" />
                  Historique des exports
                  <Badge variant="secondary">{filteredEntries.filter(e => e.type === "export").length}</Badge>
                </CardTitle>
                <Button
                  onClick={() => setExportDialogOpen(true)}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Nouvel export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Format</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Enregistrements</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntries.filter(e => e.type === "export").map((entry) => (
                      <TableRow key={entry.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{entry.name}</div>
                            <div className="text-xs text-gray-500 max-w-[200px] truncate">
                              {entry.description}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getFormatIcon(entry.format)}
                            <span className="uppercase">{entry.format}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(entry.status)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {entry.recordCount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatFileSize(entry.fileSize)}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{format(entry.createdAt, "dd/MM/yyyy HH:mm")}</div>
                            <div className="text-xs text-gray-500">par {entry.createdBy}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {entry.status === "completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                title="Télécharger"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                              onClick={() => {
                                setSelectedEntry(entry);
                                setDeleteDialogOpen(true);
                              }}
                              title="Supprimer"
                            >
                              <XCircle className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Modèles d'export
                  <Badge variant="secondary">{mockTemplates.length}</Badge>
                </CardTitle>
                <Button onClick={() => setTemplateDialogOpen(true)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Nouveau modèle
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTemplates.map((template) => (
                  <Card key={template.id} className={`border-l-4 ${template.isDefault ? 'border-l-blue-500' : 'border-l-gray-300'}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{template.name}</h4>
                            {template.isDefault && (
                              <Badge className="bg-blue-100 text-blue-800">Par défaut</Badge>
                            )}
                            <div className="flex items-center gap-1">
                              {getFormatIcon(template.format)}
                              <span className="text-sm uppercase">{template.format}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{template.description}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <strong>Tables:</strong> {template.tables.join(", ")}
                            </div>
                            <div>
                              <strong>Tri:</strong> {template.sorting?.map(s => `${s.column} (${s.direction})`).join(", ") || "Aucun"}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => {
                              setExportDialogOpen(true);
                              // Pre-fill with template
                            }}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Utiliser
                          </Button>
                          <Button size="sm" variant="outline">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Import Dialog */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Importer des données
            </DialogTitle>
            <DialogDescription>
              Sélectionnez le fichier à importer et configurez les paramètres d'import.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Fichier à importer</Label>
              <Input type="file" accept=".xlsx,.xls,.csv,.json,.xml" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type de données</Label>
                <Select defaultValue="clients">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clients">Clients</SelectItem>
                    <SelectItem value="vendors">Fournisseurs</SelectItem>
                    <SelectItem value="accounts">Plan comptable</SelectItem>
                    <SelectItem value="journal_entries">Écritures comptables</SelectItem>
                    <SelectItem value="invoices">Factures</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Période fiscale</Label>
                <Select defaultValue="2024">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Options d'import</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="validate-data" defaultChecked />
                  <Label htmlFor="validate-data">Valider les données avant import</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="skip-duplicates" defaultChecked />
                  <Label htmlFor="skip-duplicates">Ignorer les doublons</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="backup-before-import" defaultChecked />
                  <Label htmlFor="backup-before-import">Créer une sauvegarde avant import</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleImportData} className="bg-blue-600 hover:bg-blue-700">
              Démarrer l'import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-purple-600" />
              Exporter des données
            </DialogTitle>
            <DialogDescription>
              Configurez les paramètres d'export des données comptables.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type de données</Label>
                <Select defaultValue="journal_entries">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="journal_entries">Journal des écritures</SelectItem>
                    <SelectItem value="balance">Balance générale</SelectItem>
                    <SelectItem value="clients">Liste des clients</SelectItem>
                    <SelectItem value="vendors">Liste des fournisseurs</SelectItem>
                    <SelectItem value="invoices">Factures</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Format d'export</Label>
                <Select defaultValue="excel">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                    <SelectItem value="csv">CSV (.csv)</SelectItem>
                    <SelectItem value="json">JSON (.json)</SelectItem>
                    <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Période de début</Label>
                <Input type="date" defaultValue="2024-01-01" />
              </div>
              <div className="space-y-2">
                <Label>Période de fin</Label>
                <Input type="date" defaultValue="2024-12-31" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Modèle d'export</Label>
              <Select defaultValue="default">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Modèle par défaut</SelectItem>
                  <SelectItem value="ohada">Format OHADA</SelectItem>
                  <SelectItem value="tva">Format TVA</SelectItem>
                  <SelectItem value="audit">Format Audit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Options d'export</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="include-headers" defaultChecked />
                  <Label htmlFor="include-headers">Inclure les en-têtes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="compress-file" />
                  <Label htmlFor="compress-file">Compresser le fichier</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleExportData} className="bg-purple-600 hover:bg-purple-700">
              Démarrer l'export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Entry Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Supprimer l'entrée
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette entrée d'import/export ? Cette action est irréversible.
              {selectedEntry && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <strong>{selectedEntry.name}</strong>
                  <br />
                  <span className="text-sm text-gray-600">{selectedEntry.description}</span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEntry}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DataImportExport;