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
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  BarChart3,
  PieChart,
  TrendingUp,
  Calendar,
  Filter,
  Download,
  Share2,
  Settings,
  Eye,
  Edit,
  Copy,
  Trash2,
  Plus,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Star,
  BookOpen,
  Calculator,
  DollarSign,
  Target,
  Activity,
  Zap,
  Database,
  Layout,
  Grid,
  List,
  MoreHorizontal,
  PlayCircle,
  PauseCircle,
  StopCircle,
  Save,
  FolderOpen,
  Tag,
  Hash,
  Percent,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { format, addDays } from "date-fns";
import { useToast } from "@/components/ui/use-toast";
import DatePickerWithRange from "@/components/ui/date-picker-with-range";

interface CustomReport {
  id: string;
  name: string;
  description: string;
  category: "financial" | "operational" | "compliance" | "analytics" | "custom";
  type: "table" | "chart" | "dashboard" | "document";
  status: "active" | "draft" | "archived" | "scheduled";
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastRunAt?: Date;
  nextRunAt?: Date;
  isScheduled: boolean;
  schedule?: ReportSchedule;
  parameters: ReportParameter[];
  dataSource: DataSource;
  visualization: VisualizationConfig;
  filters: ReportFilter[];
  sorting: SortConfig[];
  grouping: string[];
  calculations: CalculationConfig[];
  formatting: FormattingConfig;
  sharing: SharingConfig;
  tags: string[];
  isFavorite: boolean;
  runCount: number;
  avgExecutionTime: number;
  fileSize: number;
  recipients: string[];
}

interface ReportSchedule {
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly" | "custom";
  time: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  isActive: boolean;
  timezone: string;
  format: "pdf" | "excel" | "csv" | "email";
  emailSubject?: string;
  emailBody?: string;
}

interface ReportParameter {
  id: string;
  name: string;
  label: string;
  type: "text" | "number" | "date" | "daterange" | "select" | "multiselect" | "boolean";
  required: boolean;
  defaultValue?: any;
  options?: { value: string; label: string }[];
  validation?: string;
  description?: string;
}

interface DataSource {
  type: "database" | "api" | "file" | "manual";
  connection: string;
  query?: string;
  tables: string[];
  joins?: JoinConfig[];
  aggregations?: AggregationConfig[];
}

interface JoinConfig {
  table: string;
  type: "inner" | "left" | "right" | "full";
  on: string;
}

interface AggregationConfig {
  field: string;
  function: "sum" | "avg" | "count" | "min" | "max" | "distinct";
  alias?: string;
}

interface VisualizationConfig {
  type: "table" | "bar" | "line" | "pie" | "area" | "scatter" | "gauge" | "kpi" | "dashboard" | "chart" | "document";
  title: string;
  subtitle?: string;
  xAxis?: string;
  yAxis?: string;
  colors?: string[];
  showLegend: boolean;
  showGrid: boolean;
  responsive: boolean;
}

interface ReportFilter {
  field: string;
  operator: "equals" | "not_equals" | "contains" | "starts_with" | "ends_with" | "greater_than" | "less_than" | "between" | "in" | "not_in";
  value: any;
  label: string;
}

interface SortConfig {
  field: string;
  direction: "asc" | "desc";
  priority: number;
}

interface CalculationConfig {
  id: string;
  name: string;
  formula: string;
  type: "sum" | "average" | "percentage" | "ratio" | "custom";
  format: "number" | "currency" | "percentage";
}

interface FormattingConfig {
  theme: "default" | "professional" | "modern" | "minimal";
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  fonts: {
    header: string;
    body: string;
  };
  layout: "portrait" | "landscape";
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

interface SharingConfig {
  isPublic: boolean;
  allowedUsers: string[];
  allowedRoles: string[];
  permissions: {
    view: boolean;
    edit: boolean;
    share: boolean;
    delete: boolean;
  };
  expiresAt?: Date;
}

interface CustomReportsManagerProps {
  reports?: CustomReport[];
  onCreateReport?: (report: Partial<CustomReport>) => void;
  onUpdateReport?: (reportId: string, updates: Partial<CustomReport>) => void;
  onDeleteReport?: (reportId: string) => void;
  onRunReport?: (reportId: string, parameters?: any) => void;
  onScheduleReport?: (reportId: string, schedule: ReportSchedule) => void;
  onShareReport?: (reportId: string, sharing: SharingConfig) => void;
}

const CustomReportsManager = ({
  reports = [],
  onCreateReport,
  onUpdateReport,
  onDeleteReport,
  onRunReport,
  onScheduleReport,
  onShareReport,
}: CustomReportsManagerProps) => {
  const [activeTab, setActiveTab] = useState("reports");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<CustomReport | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    category: "all",
    type: "all",
    status: "all",
    creator: "all",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  const { toast } = useToast();

  // Mock data for demonstration
  const mockReports: CustomReport[] = reports.length > 0 ? reports : [
    {
      id: "1",
      name: "Rapport de Performance Financière",
      description: "Analyse détaillée des performances financières avec indicateurs clés OHADA",
      category: "financial",
      type: "dashboard",
      status: "active",
      createdAt: new Date(2024, 0, 15),
      updatedAt: new Date(2024, 0, 20),
      createdBy: "Marie Comptable",
      lastRunAt: new Date(2024, 0, 20, 9, 30),
      nextRunAt: new Date(2024, 0, 21, 9, 30),
      isScheduled: true,
      schedule: {
        frequency: "daily",
        time: "09:30",
        isActive: true,
        timezone: "Africa/Douala",
        format: "pdf",
        emailSubject: "Rapport Financier Quotidien",
      },
      parameters: [
        {
          id: "period",
          name: "period",
          label: "Période",
          type: "daterange",
          required: true,
          defaultValue: { from: new Date(2024, 0, 1), to: new Date() },
        },
        {
          id: "currency",
          name: "currency",
          label: "Devise",
          type: "select",
          required: false,
          defaultValue: "XAF",
          options: [
            { value: "XAF", label: "Franc CFA (XAF)" },
            { value: "EUR", label: "Euro (EUR)" },
            { value: "USD", label: "Dollar US (USD)" },
          ],
        },
      ],
      dataSource: {
        type: "database",
        connection: "main_db",
        tables: ["journal_entries", "accounts", "invoices"],
        aggregations: [
          { field: "amount", function: "sum", alias: "total_amount" },
          { field: "transactions", function: "count", alias: "transaction_count" },
        ],
      },
      visualization: {
        type: "dashboard",
        title: "Performance Financière",
        subtitle: "Indicateurs clés de performance",
        showLegend: true,
        showGrid: true,
        responsive: true,
        colors: ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
      },
      filters: [
        {
          field: "date",
          operator: "between",
          value: [new Date(2024, 0, 1), new Date()],
          label: "Période",
        },
        {
          field: "status",
          operator: "equals",
          value: "active",
          label: "Statut actif",
        },
      ],
      sorting: [
        { field: "date", direction: "desc", priority: 1 },
        { field: "amount", direction: "desc", priority: 2 },
      ],
      grouping: ["account_type", "month"],
      calculations: [
        {
          id: "growth_rate",
          name: "Taux de croissance",
          formula: "((current_period - previous_period) / previous_period) * 100",
          type: "percentage",
          format: "percentage",
        },
        {
          id: "margin",
          name: "Marge bénéficiaire",
          formula: "(revenue - costs) / revenue * 100",
          type: "percentage",
          format: "percentage",
        },
      ],
      formatting: {
        theme: "professional",
        colors: {
          primary: "#1E40AF",
          secondary: "#64748B",
          accent: "#10B981",
        },
        fonts: {
          header: "Inter",
          body: "Inter",
        },
        layout: "landscape",
        margins: { top: 20, right: 20, bottom: 20, left: 20 },
      },
      sharing: {
        isPublic: false,
        allowedUsers: ["admin@company.com", "finance@company.com"],
        allowedRoles: ["admin", "finance_manager"],
        permissions: {
          view: true,
          edit: false,
          share: false,
          delete: false,
        },
      },
      tags: ["finance", "performance", "ohada", "quotidien"],
      isFavorite: true,
      runCount: 45,
      avgExecutionTime: 2.3,
      fileSize: 1250000,
      recipients: ["direction@company.com", "finance@company.com"],
    },
    {
      id: "2",
      name: "Balance Générale SYSCOHADA",
      description: "Balance générale conforme aux normes SYSCOHADA 2017",
      category: "compliance",
      type: "table",
      status: "active",
      createdAt: new Date(2024, 0, 10),
      updatedAt: new Date(2024, 0, 18),
      createdBy: "Paul Auditeur",
      lastRunAt: new Date(2024, 0, 18, 16, 0),
      isScheduled: false,
      parameters: [
        {
          id: "fiscal_year",
          name: "fiscal_year",
          label: "Exercice fiscal",
          type: "select",
          required: true,
          defaultValue: "2024",
          options: [
            { value: "2024", label: "2024" },
            { value: "2023", label: "2023" },
            { value: "2022", label: "2022" },
          ],
        },
      ],
      dataSource: {
        type: "database",
        connection: "main_db",
        tables: ["accounts", "journal_entries"],
        joins: [
          {
            table: "journal_entries",
            type: "left",
            on: "accounts.id = journal_entries.account_id",
          },
        ],
      },
      visualization: {
        type: "table",
        title: "Balance Générale",
        subtitle: "Conforme SYSCOHADA 2017",
        showLegend: false,
        showGrid: true,
        responsive: true,
      },
      filters: [
        {
          field: "account_type",
          operator: "in",
          value: ["asset", "liability", "equity"],
          label: "Types de comptes",
        },
      ],
      sorting: [
        { field: "account_number", direction: "asc", priority: 1 },
      ],
      grouping: ["account_class"],
      calculations: [
        {
          id: "balance",
          name: "Solde",
          formula: "debit_total - credit_total",
          type: "sum",
          format: "currency",
        },
      ],
      formatting: {
        theme: "professional",
        colors: {
          primary: "#1E40AF",
          secondary: "#64748B",
          accent: "#10B981",
        },
        fonts: {
          header: "Inter",
          body: "Inter",
        },
        layout: "portrait",
        margins: { top: 25, right: 20, bottom: 25, left: 20 },
      },
      sharing: {
        isPublic: false,
        allowedUsers: ["audit@company.com"],
        allowedRoles: ["admin", "auditor"],
        permissions: {
          view: true,
          edit: false,
          share: true,
          delete: false,
        },
      },
      tags: ["balance", "syscohada", "compliance", "audit"],
      isFavorite: false,
      runCount: 12,
      avgExecutionTime: 4.7,
      fileSize: 850000,
      recipients: ["audit@company.com", "direction@company.com"],
    },
    {
      id: "3",
      name: "Analyse des Ventes par Région",
      description: "Rapport détaillé des ventes par région avec tendances et prévisions",
      category: "operational",
      type: "chart",
      status: "draft",
      createdAt: new Date(2024, 0, 12),
      updatedAt: new Date(2024, 0, 19),
      createdBy: "Sophie Commercial",
      isScheduled: false,
      parameters: [
        {
          id: "regions",
          name: "regions",
          label: "Régions",
          type: "multiselect",
          required: false,
          options: [
            { value: "centre", label: "Centre" },
            { value: "littoral", label: "Littoral" },
            { value: "ouest", label: "Ouest" },
            { value: "nord", label: "Nord" },
          ],
        },
      ],
      dataSource: {
        type: "database",
        connection: "main_db",
        tables: ["invoices", "clients"],
        joins: [
          {
            table: "clients",
            type: "inner",
            on: "invoices.client_id = clients.id",
          },
        ],
      },
      visualization: {
        type: "bar",
        title: "Ventes par Région",
        subtitle: "Analyse comparative des performances régionales",
        xAxis: "region",
        yAxis: "sales_amount",
        showLegend: true,
        showGrid: true,
        responsive: true,
        colors: ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
      },
      filters: [],
      sorting: [
        { field: "sales_amount", direction: "desc", priority: 1 },
      ],
      grouping: ["region", "month"],
      calculations: [
        {
          id: "growth",
          name: "Croissance",
          formula: "((current_month - previous_month) / previous_month) * 100",
          type: "percentage",
          format: "percentage",
        },
      ],
      formatting: {
        theme: "modern",
        colors: {
          primary: "#6366F1",
          secondary: "#8B5CF6",
          accent: "#06B6D4",
        },
        fonts: {
          header: "Inter",
          body: "Inter",
        },
        layout: "landscape",
        margins: { top: 20, right: 20, bottom: 20, left: 20 },
      },
      sharing: {
        isPublic: false,
        allowedUsers: ["commercial@company.com"],
        allowedRoles: ["admin", "sales_manager"],
        permissions: {
          view: true,
          edit: true,
          share: false,
          delete: false,
        },
      },
      tags: ["ventes", "régions", "commercial", "analyse"],
      isFavorite: false,
      runCount: 3,
      avgExecutionTime: 1.8,
      fileSize: 420000,
      recipients: ["commercial@company.com"],
    },
  ];

  // Filter reports based on search and filters
  const filteredReports = mockReports.filter((report) => {
    const matchesSearch =
      !searchTerm ||
      report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = filters.category === "all" || report.category === filters.category;
    const matchesType = filters.type === "all" || report.type === filters.type;
    const matchesStatus = filters.status === "all" || report.status === filters.status;
    const matchesCreator = filters.creator === "all" || report.createdBy.toLowerCase().includes(filters.creator.toLowerCase());

    return matchesSearch && matchesCategory && matchesType && matchesStatus && matchesCreator;
  });

  const handleRunReport = (report: CustomReport) => {
    setIsGenerating(true);
    setGenerationProgress(0);
    
    // Simulate report generation
    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          toast({
            title: "Rapport généré",
            description: `Le rapport "${report.name}" a été généré avec succès.`,
          });
          return 100;
        }
        return prev + 20;
      });
    }, 500);

    onRunReport?.(report.id);
  };

  const handleDeleteReport = () => {
    if (!selectedReport) return;
    
    onDeleteReport?.(selectedReport.id);
    toast({
      title: "Rapport supprimé",
      description: "Le rapport a été supprimé définitivement.",
      variant: "destructive",
    });
    setDeleteDialogOpen(false);
    setSelectedReport(null);
  };

  const getStatusBadge = (status: CustomReport["status"]) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Actif
          </Badge>
        );
      case "draft":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Edit className="w-3 h-3 mr-1" />
            Brouillon
          </Badge>
        );
      case "archived":
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-300">
            <FolderOpen className="w-3 h-3 mr-1" />
            Archivé
          </Badge>
        );
      case "scheduled":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-300">
            <Clock className="w-3 h-3 mr-1" />
            Programmé
          </Badge>
        );
    }
  };

  const getCategoryBadge = (category: CustomReport["category"]) => {
    switch (category) {
      case "financial":
        return <Badge className="bg-blue-100 text-blue-800">Financier</Badge>;
      case "operational":
        return <Badge className="bg-green-100 text-green-800">Opérationnel</Badge>;
      case "compliance":
        return <Badge className="bg-purple-100 text-purple-800">Conformité</Badge>;
      case "analytics":
        return <Badge className="bg-orange-100 text-orange-800">Analytique</Badge>;
      case "custom":
        return <Badge className="bg-gray-100 text-gray-800">Personnalisé</Badge>;
    }
  };

  const getTypeIcon = (type: CustomReport["type"]) => {
    switch (type) {
      case "table":
        return <List className="w-4 h-4 text-blue-600" />;
      case "chart":
        return <BarChart3 className="w-4 h-4 text-green-600" />;
      case "dashboard":
        return <Layout className="w-4 h-4 text-purple-600" />;
      case "document":
        return <FileText className="w-4 h-4 text-orange-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const resetFilters = () => {
    setFilters({
      category: "all",
      type: "all",
      status: "all",
      creator: "all",
    });
    setSearchTerm("");
  };

  // Calculate statistics
  const stats = {
    totalReports: mockReports.length,
    activeReports: mockReports.filter(r => r.status === "active").length,
    scheduledReports: mockReports.filter(r => r.isScheduled).length,
    favoriteReports: mockReports.filter(r => r.isFavorite).length,
    totalRuns: mockReports.reduce((sum, r) => sum + r.runCount, 0),
    avgExecutionTime: mockReports.reduce((sum, r) => sum + r.avgExecutionTime, 0) / mockReports.length,
  };

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            Rapports Personnalisables
          </h1>
          <p className="text-gray-600 mt-2">
            Création et gestion de rapports personnalisés pour l'analyse comptable OHADA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="text-purple-600 border-purple-300 hover:bg-purple-50"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Modèles
          </Button>
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouveau rapport
          </Button>
        </div>
      </div>

      {/* Progress Indicator */}
      {isGenerating && (
        <Alert>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <AlertTitle>Génération en cours...</AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <Progress value={generationProgress} />
              <p className="text-sm">{generationProgress}% terminé</p>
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
                  {stats.totalReports}
                </p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.activeReports}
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
                <p className="text-sm font-medium text-gray-600">Programmés</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.scheduledReports}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Favoris</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {stats.favoriteReports}
                </p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Exécutions</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.totalRuns}
                </p>
              </div>
              <Activity className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Temps moy.</p>
                <p className="text-lg font-bold text-gray-600">
                  {stats.avgExecutionTime.toFixed(1)}s
                </p>
              </div>
              <Zap className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-auto grid-cols-4">
          <TabsTrigger value="reports">
            Rapports ({stats.totalReports})
          </TabsTrigger>
          <TabsTrigger value="scheduled">
            Programmés ({stats.scheduledReports})
          </TabsTrigger>
          <TabsTrigger value="favorites">
            Favoris ({stats.favoriteReports})
          </TabsTrigger>
          <TabsTrigger value="templates">
            Modèles
          </TabsTrigger>
        </TabsList>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Liste des rapports
                  <Badge variant="secondary">{filteredReports.length}</Badge>
                </CardTitle>
                <Button
                  onClick={() => setCreateDialogOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau rapport
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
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

                {/* Category Filter */}
                <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    <SelectItem value="financial">Financier</SelectItem>
                    <SelectItem value="operational">Opérationnel</SelectItem>
                    <SelectItem value="compliance">Conformité</SelectItem>
                    <SelectItem value="analytics">Analytique</SelectItem>
                    <SelectItem value="custom">Personnalisé</SelectItem>
                  </SelectContent>
                </Select>

                {/* Type Filter */}
                <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="table">Tableau</SelectItem>
                    <SelectItem value="chart">Graphique</SelectItem>
                    <SelectItem value="dashboard">Tableau de bord</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>

                {/* Status Filter */}
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="active">Actif</SelectItem>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="archived">Archivé</SelectItem>
                    <SelectItem value="scheduled">Programmé</SelectItem>
                  </SelectContent>
                </Select>

                {/* Creator Filter */}
                <Input
                  placeholder="Créateur..."
                  value={filters.creator === "all" ? "" : filters.creator}
                  onChange={(e) => setFilters(prev => ({ ...prev, creator: e.target.value || "all" }))}
                />

                {/* Reset Button */}
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>

              {/* Reports Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Dernière exécution</TableHead>
                      <TableHead>Performances</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReports.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <FileText className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">Aucun rapport trouvé</p>
                            <Button variant="outline" onClick={resetFilters}>
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredReports.map((report) => (
                        <TableRow key={report.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {getTypeIcon(report.type)}
                                <span className="font-medium">{report.name}</span>
                                {report.isFavorite && (
                                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                )}
                              </div>
                              <div className="text-xs text-gray-500 max-w-[300px] truncate">
                                {report.description}
                              </div>
                              {report.tags && report.tags.length > 0 && (
                                <div className="flex gap-1">
                                  {report.tags.slice(0, 3).map((tag, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getCategoryBadge(report.category)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getTypeIcon(report.type)}
                              <span className="capitalize">{report.type}</span>
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(report.status)}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {report.lastRunAt ? (
                                <>
                                  <div>{format(report.lastRunAt, "dd/MM/yyyy")}</div>
                                  <div className="text-xs text-gray-500">
                                    {format(report.lastRunAt, "HH:mm")}
                                  </div>
                                </>
                              ) : (
                                <span className="text-gray-400">Jamais exécuté</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm space-y-1">
                              <div className="flex items-center gap-1">
                                <Activity className="w-3 h-3 text-gray-400" />
                                <span>{report.runCount} exécutions</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Zap className="w-3 h-3 text-gray-400" />
                                <span>{report.avgExecutionTime.toFixed(1)}s</span>
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatFileSize(report.fileSize)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => handleRunReport(report)}
                                className="h-8 bg-blue-600 hover:bg-blue-700"
                                title="Exécuter"
                              >
                                <PlayCircle className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                title="Voir"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-orange-600 border-orange-300 hover:bg-orange-50"
                                onClick={() => {
                                  setSelectedReport(report);
                                  setEditDialogOpen(true);
                                }}
                                title="Modifier"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-purple-600 border-purple-300 hover:bg-purple-50"
                                onClick={() => {
                                  setSelectedReport(report);
                                  setShareDialogOpen(true);
                                }}
                                title="Partager"
                              >
                                <Share2 className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => {
                                  setSelectedReport(report);
                                  setDeleteDialogOpen(true);
                                }}
                                title="Supprimer"
                              >
                                <Trash2 className="h-3 w-3" />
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

        {/* Other tabs content would go here */}
        <TabsContent value="scheduled">
          <Card>
            <CardHeader>
              <CardTitle>Rapports programmés</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Gestion des rapports programmés...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="favorites">
          <Card>
            <CardHeader>
              <CardTitle>Rapports favoris</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Vos rapports favoris...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Modèles de rapports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">Modèles prédéfinis...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Report Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              Créer un nouveau rapport
            </DialogTitle>
            <DialogDescription>
              Configurez les paramètres de votre rapport personnalisé.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Informations générales</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nom du rapport</Label>
                  <Input placeholder="Mon rapport personnalisé..." />
                </div>
                <div className="space-y-2">
                  <Label>Catégorie</Label>
                  <Select defaultValue="financial">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="financial">Financier</SelectItem>
                      <SelectItem value="operational">Opérationnel</SelectItem>
                      <SelectItem value="compliance">Conformité</SelectItem>
                      <SelectItem value="analytics">Analytique</SelectItem>
                      <SelectItem value="custom">Personnalisé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea placeholder="Description du rapport..." rows={3} />
              </div>
            </div>

            <Separator />

            {/* Data Source */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Source de données</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type de source</Label>
                  <Select defaultValue="database">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="database">Base de données</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                      <SelectItem value="file">Fichier</SelectItem>
                      <SelectItem value="manual">Manuel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tables</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner les tables..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="journal_entries">Écritures comptables</SelectItem>
                      <SelectItem value="accounts">Plan comptable</SelectItem>
                      <SelectItem value="clients">Clients</SelectItem>
                      <SelectItem value="vendors">Fournisseurs</SelectItem>
                      <SelectItem value="invoices">Factures</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* Visualization */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Visualisation</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Type de visualisation</Label>
                  <Select defaultValue="table">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="table">Tableau</SelectItem>
                      <SelectItem value="bar">Graphique en barres</SelectItem>
                      <SelectItem value="line">Graphique linéaire</SelectItem>
                      <SelectItem value="pie">Graphique circulaire</SelectItem>
                      <SelectItem value="dashboard">Tableau de bord</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Titre</Label>
                  <Input placeholder="Titre du rapport..." />
                </div>
                <div className="space-y-2">
                  <Label>Sous-titre</Label>
                  <Input placeholder="Sous-titre (optionnel)..." />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Annuler
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Créer le rapport
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Report Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              Supprimer le rapport
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce rapport ? Cette action est irréversible.
              {selectedReport && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <strong>{selectedReport.name}</strong>
                  <br />
                  <span className="text-sm text-gray-600">{selectedReport.description}</span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteReport}
              className="bg-red-600 hover:bg-red-700"
            >
              Supprimer définitivement
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomReportsManager;