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
  Download,
  Upload,
  Database,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Settings,
  FileText,
  HardDrive,
  CloudIcon,
  ServerIcon,
  CalendarIcon,
  UserIcon,
  LockIcon,
  UnlockIcon,
  PlayIcon,
  PauseIcon,
  HistoryIcon,
  ArchiveIcon,
  FolderIcon,
  SearchIcon,
  FilterIcon,
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/components/ui/use-toast";

interface BackupEntry {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  createdBy: string;
  size: number;
  type: "full" | "incremental" | "differential";
  status: "completed" | "in_progress" | "failed" | "scheduled";
  location: "local" | "cloud" | "external";
  encryption: boolean;
  compression: boolean;
  retentionDays: number;
  checksum: string;
  tables: string[];
  recordCount: number;
  duration: number; // seconds
  errorMessage?: string;
  tags?: string[];
  fiscalPeriod: string;
  isAutomatic: boolean;
}

interface RestorePoint {
  id: string;
  backupId: string;
  name: string;
  timestamp: Date;
  dataIntegrity: "verified" | "corrupted" | "unknown";
  compatibility: "compatible" | "incompatible" | "warning";
  size: number;
  description: string;
}

interface BackupSchedule {
  id: string;
  name: string;
  description: string;
  frequency: "daily" | "weekly" | "monthly" | "custom";
  time: string;
  type: "full" | "incremental" | "differential";
  isActive: boolean;
  lastRun?: Date;
  nextRun: Date;
  retentionDays: number;
  location: "local" | "cloud" | "external";
  encryption: boolean;
  compression: boolean;
  includeTables: string[];
  excludeTables: string[];
}

interface DataBackupRestoreProps {
  backups?: BackupEntry[];
  schedules?: BackupSchedule[];
  onCreateBackup?: (config: any) => void;
  onRestoreBackup?: (backupId: string, options: any) => void;
  onDeleteBackup?: (backupId: string) => void;
  onScheduleBackup?: (schedule: BackupSchedule) => void;
  onExportBackup?: (backupId: string, format: "sql" | "json" | "csv") => void;
}

const DataBackupRestore = ({
  backups = [],
  schedules = [],
  onCreateBackup,
  onRestoreBackup,
  onDeleteBackup,
  onScheduleBackup,
  onExportBackup,
}: DataBackupRestoreProps) => {
  const [activeTab, setActiveTab] = useState("backups");
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<BackupEntry | null>(null);
  const [backupProgress, setBackupProgress] = useState(0);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const [isBackupInProgress, setIsBackupInProgress] = useState(false);
  const [isRestoreInProgress, setIsRestoreInProgress] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    type: "all",
    status: "all",
    location: "all",
    period: "all",
  });

  const { toast } = useToast();

  // Mock data for demonstration
  const mockBackups: BackupEntry[] =
    backups.length > 0
      ? backups
      : [
          {
            id: "1",
            name: "Sauvegarde complète - Décembre 2023",
            description: "Sauvegarde complète de fin d'exercice avec toutes les données comptables",
            createdAt: new Date(2023, 11, 31, 23, 30),
            createdBy: "Admin System",
            size: 2500000000, // 2.5 GB
            type: "full",
            status: "completed",
            location: "cloud",
            encryption: true,
            compression: true,
            retentionDays: 365,
            checksum: "sha256:a1b2c3d4e5f6...",
            tables: ["journal_entries", "accounts", "clients", "vendors", "invoices"],
            recordCount: 125000,
            duration: 1800, // 30 minutes
            tags: ["fin-exercice", "complet", "2023"],
            fiscalPeriod: "2023",
            isAutomatic: true,
          },
          {
            id: "2",
            name: "Sauvegarde incrémentale - 15 Janvier 2024",
            description: "Sauvegarde des modifications depuis la dernière sauvegarde complète",
            createdAt: new Date(2024, 0, 15, 2, 0),
            createdBy: "Backup Scheduler",
            size: 150000000, // 150 MB
            type: "incremental",
            status: "completed",
            location: "local",
            encryption: true,
            compression: true,
            retentionDays: 90,
            checksum: "sha256:f6e5d4c3b2a1...",
            tables: ["journal_entries", "invoices"],
            recordCount: 2500,
            duration: 180, // 3 minutes
            tags: ["incremental", "quotidien"],
            fiscalPeriod: "2024",
            isAutomatic: true,
          },
          {
            id: "3",
            name: "Sauvegarde manuelle - Migration système",
            description: "Sauvegarde avant mise à jour du système comptable",
            createdAt: new Date(2024, 0, 10, 14, 15),
            createdBy: "Jean Administrateur",
            size: 1800000000, // 1.8 GB
            type: "full",
            status: "completed",
            location: "external",
            encryption: true,
            compression: false,
            retentionDays: 180,
            checksum: "sha256:b2c3d4e5f6a1...",
            tables: ["journal_entries", "accounts", "clients", "vendors", "invoices", "settings"],
            recordCount: 98000,
            duration: 2400, // 40 minutes
            tags: ["migration", "manuel", "critique"],
            fiscalPeriod: "2024",
            isAutomatic: false,
          },
          {
            id: "4",
            name: "Sauvegarde en cours...",
            description: "Sauvegarde différentielle hebdomadaire",
            createdAt: new Date(),
            createdBy: "Backup Scheduler",
            size: 0,
            type: "differential",
            status: "in_progress",
            location: "cloud",
            encryption: true,
            compression: true,
            retentionDays: 30,
            checksum: "",
            tables: ["journal_entries", "invoices", "payments"],
            recordCount: 0,
            duration: 0,
            tags: ["hebdomadaire", "auto"],
            fiscalPeriod: "2024",
            isAutomatic: true,
          },
          {
            id: "5",
            name: "Sauvegarde échouée - 12 Janvier 2024",
            description: "Tentative de sauvegarde interrompue par erreur réseau",
            createdAt: new Date(2024, 0, 12, 3, 0),
            createdBy: "Backup Scheduler",
            size: 0,
            type: "incremental",
            status: "failed",
            location: "cloud",
            encryption: true,
            compression: true,
            retentionDays: 90,
            checksum: "",
            tables: [],
            recordCount: 0,
            duration: 0,
            errorMessage: "Erreur de connexion réseau - Timeout après 5 minutes",
            tags: ["echec", "reseau"],
            fiscalPeriod: "2024",
            isAutomatic: true,
          },
        ];

  const mockSchedules: BackupSchedule[] =
    schedules.length > 0
      ? schedules
      : [
          {
            id: "1",
            name: "Sauvegarde quotidienne",
            description: "Sauvegarde incrémentale automatique chaque jour à 2h00",
            frequency: "daily",
            time: "02:00",
            type: "incremental",
            isActive: true,
            lastRun: new Date(2024, 0, 15, 2, 0),
            nextRun: new Date(2024, 0, 16, 2, 0),
            retentionDays: 30,
            location: "cloud",
            encryption: true,
            compression: true,
            includeTables: ["journal_entries", "invoices", "payments"],
            excludeTables: ["audit_logs", "temp_data"],
          },
          {
            id: "2",
            name: "Sauvegarde hebdomadaire complète",
            description: "Sauvegarde complète chaque dimanche à minuit",
            frequency: "weekly",
            time: "00:00",
            type: "full",
            isActive: true,
            lastRun: new Date(2024, 0, 14, 0, 0),
            nextRun: new Date(2024, 0, 21, 0, 0),
            retentionDays: 90,
            location: "local",
            encryption: true,
            compression: true,
            includeTables: ["*"],
            excludeTables: ["temp_data"],
          },
          {
            id: "3",
            name: "Sauvegarde mensuelle archivage",
            description: "Sauvegarde complète pour archivage long terme",
            frequency: "monthly",
            time: "23:00",
            type: "full",
            isActive: false,
            nextRun: new Date(2024, 1, 1, 23, 0),
            retentionDays: 365,
            location: "external",
            encryption: true,
            compression: true,
            includeTables: ["*"],
            excludeTables: [],
          },
        ];

  // Filter backups based on search and filters
  const filteredBackups = mockBackups.filter((backup) => {
    const matchesSearch =
      !searchTerm ||
      backup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      backup.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      backup.createdBy.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filters.type === "all" || backup.type === filters.type;
    const matchesStatus = filters.status === "all" || backup.status === filters.status;
    const matchesLocation = filters.location === "all" || backup.location === filters.location;
    const matchesPeriod = filters.period === "all" || backup.fiscalPeriod === filters.period;

    return matchesSearch && matchesType && matchesStatus && matchesLocation && matchesPeriod;
  });

  const handleCreateBackup = () => {
    setIsBackupInProgress(true);
    setBackupProgress(0);
    
    // Simulate backup progress
    const interval = setInterval(() => {
      setBackupProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsBackupInProgress(false);
          toast({
            title: "Sauvegarde terminée",
            description: "La sauvegarde a été créée avec succès.",
          });
          return 100;
        }
        return prev + 10;
      });
    }, 500);

    setBackupDialogOpen(false);
  };

  const handleRestoreBackup = () => {
    if (!selectedBackup) return;
    
    setIsRestoreInProgress(true);
    setRestoreProgress(0);
    
    // Simulate restore progress
    const interval = setInterval(() => {
      setRestoreProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRestoreInProgress(false);
          toast({
            title: "Restauration terminée",
            description: "Les données ont été restaurées avec succès.",
          });
          return 100;
        }
        return prev + 8;
      });
    }, 600);

    setRestoreDialogOpen(false);
  };

  const handleDeleteBackup = () => {
    if (!selectedBackup) return;
    
    onDeleteBackup?.(selectedBackup.id);
    toast({
      title: "Sauvegarde supprimée",
      description: "La sauvegarde a été supprimée définitivement.",
      variant: "destructive",
    });
    setDeleteDialogOpen(false);
    setSelectedBackup(null);
  };

  const getStatusBadge = (status: BackupEntry["status"]) => {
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
            <Clock className="w-3 h-3 mr-1" />
            Programmé
          </Badge>
        );
    }
  };

  const getTypeBadge = (type: BackupEntry["type"]) => {
    switch (type) {
      case "full":
        return <Badge className="bg-purple-100 text-purple-800">Complète</Badge>;
      case "incremental":
        return <Badge className="bg-blue-100 text-blue-800">Incrémentale</Badge>;
      case "differential":
        return <Badge className="bg-orange-100 text-orange-800">Différentielle</Badge>;
    }
  };

  const getLocationIcon = (location: BackupEntry["location"]) => {
    switch (location) {
      case "local":
        return <HardDrive className="w-4 h-4" />;
      case "cloud":
        return <CloudIcon className="w-4 h-4" />;
      case "external":
        return <ServerIcon className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    if (seconds === 0) return "0s";
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const resetFilters = () => {
    setFilters({
      type: "all",
      status: "all",
      location: "all",
      period: "all",
    });
    setSearchTerm("");
  };

  // Calculate statistics
  const stats = {
    totalBackups: mockBackups.length,
    completedBackups: mockBackups.filter(b => b.status === "completed").length,
    failedBackups: mockBackups.filter(b => b.status === "failed").length,
    totalSize: mockBackups.filter(b => b.status === "completed").reduce((sum, b) => sum + b.size, 0),
    lastBackup: mockBackups.filter(b => b.status === "completed").sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0],
    activeSchedules: mockSchedules.filter(s => s.isActive).length,
  };

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Database className="h-8 w-8 text-blue-600" />
            Sauvegarde & Restauration
          </h1>
          <p className="text-gray-600 mt-2">
            Gestion des sauvegardes et restauration des données comptables OHADA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setScheduleDialogOpen(true)}
            variant="outline"
            size="sm"
          >
            <Clock className="h-4 w-4 mr-2" />
            Programmer
          </Button>
          <Button
            onClick={() => setBackupDialogOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Nouvelle sauvegarde
          </Button>
        </div>
      </div>

      {/* Progress Indicators */}
      {(isBackupInProgress || isRestoreInProgress) && (
        <Alert>
          <RefreshCw className="h-4 w-4 animate-spin" />
          <AlertTitle>
            {isBackupInProgress ? "Sauvegarde en cours..." : "Restauration en cours..."}
          </AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <Progress value={isBackupInProgress ? backupProgress : restoreProgress} />
              <p className="text-sm">
                {isBackupInProgress ? backupProgress : restoreProgress}% terminé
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
                  {stats.totalBackups}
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
                <p className="text-sm font-medium text-gray-600">Réussies</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.completedBackups}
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
                  {stats.failedBackups}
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
                <p className="text-sm font-medium text-gray-600">Taille totale</p>
                <p className="text-lg font-bold text-purple-600">
                  {formatFileSize(stats.totalSize)}
                </p>
              </div>
              <HardDrive className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Dernière</p>
                <p className="text-sm font-bold text-gray-800">
                  {stats.lastBackup ? format(stats.lastBackup.createdAt, "dd/MM/yyyy") : "Aucune"}
                </p>
              </div>
              <HistoryIcon className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Programmées</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats.activeSchedules}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-auto grid-cols-3">
          <TabsTrigger value="backups">
            Sauvegardes ({stats.totalBackups})
          </TabsTrigger>
          <TabsTrigger value="schedules">
            Programmation ({stats.activeSchedules})
          </TabsTrigger>
          <TabsTrigger value="restore">
            Restauration
          </TabsTrigger>
        </TabsList>

        {/* Backups Tab */}
        <TabsContent value="backups">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <ArchiveIcon className="h-5 w-5" />
                  Liste des sauvegardes
                  <Badge variant="secondary">{filteredBackups.length}</Badge>
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setBackupDialogOpen(true)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Nouvelle sauvegarde
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* Search */}
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Type Filter */}
                <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="full">Complète</SelectItem>
                    <SelectItem value="incremental">Incrémentale</SelectItem>
                    <SelectItem value="differential">Différentielle</SelectItem>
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

                {/* Location Filter */}
                <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Emplacement" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les emplacements</SelectItem>
                    <SelectItem value="local">Local</SelectItem>
                    <SelectItem value="cloud">Cloud</SelectItem>
                    <SelectItem value="external">Externe</SelectItem>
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

              {/* Backups Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Taille</TableHead>
                      <TableHead>Emplacement</TableHead>
                      <TableHead>Créé le</TableHead>
                      <TableHead>Durée</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBackups.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Database className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">Aucune sauvegarde trouvée</p>
                            <Button variant="outline" onClick={resetFilters}>
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBackups.map((backup) => (
                        <TableRow key={backup.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{backup.name}</div>
                              <div className="text-xs text-gray-500 max-w-[200px] truncate">
                                {backup.description}
                              </div>
                              {backup.tags && backup.tags.length > 0 && (
                                <div className="flex gap-1">
                                  {backup.tags.slice(0, 2).map((tag, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getTypeBadge(backup.type)}</TableCell>
                          <TableCell>{getStatusBadge(backup.status)}</TableCell>
                          <TableCell>
                            <div className="text-right">
                              <div className="font-medium">
                                {formatFileSize(backup.size)}
                              </div>
                              {backup.recordCount > 0 && (
                                <div className="text-xs text-gray-500">
                                  {backup.recordCount.toLocaleString()} enregistrements
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getLocationIcon(backup.location)}
                              <span className="capitalize">{backup.location}</span>
                              {backup.encryption && (
                                <span title="Chiffré">
                                  <LockIcon className="w-3 h-3 text-green-600" />
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{format(backup.createdAt, "dd/MM/yyyy")}</div>
                              <div className="text-xs text-gray-500">
                                {format(backup.createdAt, "HH:mm")}
                              </div>
                              <div className="text-xs text-gray-500">
                                par {backup.createdBy}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {backup.duration > 0 ? formatDuration(backup.duration) : "-"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {backup.status === "completed" && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-blue-600 border-blue-300 hover:bg-blue-50"
                                    onClick={() => {
                                      setSelectedBackup(backup);
                                      setRestoreDialogOpen(true);
                                    }}
                                    title="Restaurer"
                                  >
                                    <Upload className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                    onClick={() => onExportBackup?.(backup.id, "sql")}
                                    title="Exporter"
                                  >
                                    <Download className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => {
                                  setSelectedBackup(backup);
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

        {/* Schedules Tab */}
        <TabsContent value="schedules">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Programmation des sauvegardes
                  <Badge variant="secondary">{mockSchedules.length}</Badge>
                </CardTitle>
                <Button onClick={() => setScheduleDialogOpen(true)}>
                  <Clock className="h-4 w-4 mr-2" />
                  Nouvelle programmation
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockSchedules.map((schedule) => (
                  <Card key={schedule.id} className={`border-l-4 ${schedule.isActive ? 'border-l-green-500' : 'border-l-gray-300'}`}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{schedule.name}</h4>
                            <Badge className={schedule.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                              {schedule.isActive ? "Actif" : "Inactif"}
                            </Badge>
                            {getTypeBadge(schedule.type)}
                          </div>
                          <p className="text-sm text-gray-600">{schedule.description}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <strong>Fréquence:</strong> {schedule.frequency} à {schedule.time}
                            </div>
                            <div>
                              <strong>Emplacement:</strong> {schedule.location}
                            </div>
                            <div>
                              <strong>Rétention:</strong> {schedule.retentionDays} jours
                            </div>
                            <div>
                              <strong>Prochaine exécution:</strong> {format(schedule.nextRun, "dd/MM/yyyy HH:mm")}
                            </div>
                          </div>
                          {schedule.lastRun && (
                            <div className="text-sm text-gray-500">
                              <strong>Dernière exécution:</strong> {format(schedule.lastRun, "dd/MM/yyyy HH:mm")}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className={schedule.isActive ? "text-orange-600 border-orange-300" : "text-green-600 border-green-300"}
                          >
                            {schedule.isActive ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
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

        {/* Restore Tab */}
        <TabsContent value="restore">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Points de restauration disponibles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockBackups.filter(b => b.status === "completed").map((backup) => (
                  <Card key={backup.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{backup.name}</h4>
                            {getTypeBadge(backup.type)}
                            <Badge className="bg-blue-100 text-blue-800">
                              <Shield className="w-3 h-3 mr-1" />
                              Vérifié
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{backup.description}</p>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <strong>Date:</strong> {format(backup.createdAt, "dd/MM/yyyy HH:mm")}
                            </div>
                            <div>
                              <strong>Taille:</strong> {formatFileSize(backup.size)}
                            </div>
                            <div>
                              <strong>Enregistrements:</strong> {backup.recordCount.toLocaleString()}
                            </div>
                          </div>
                          <div className="text-sm">
                            <strong>Tables incluses:</strong> {backup.tables.join(", ")}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => {
                              setSelectedBackup(backup);
                              setRestoreDialogOpen(true);
                            }}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Restaurer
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

      {/* Create Backup Dialog */}
      <Dialog open={backupDialogOpen} onOpenChange={setBackupDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-blue-600" />
              Créer une nouvelle sauvegarde
            </DialogTitle>
            <DialogDescription>
              Configurez les paramètres de la sauvegarde des données comptables.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom de la sauvegarde</Label>
                <Input placeholder="Sauvegarde manuelle..." />
              </div>
              <div className="space-y-2">
                <Label>Type de sauvegarde</Label>
                <Select defaultValue="full">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Complète</SelectItem>
                    <SelectItem value="incremental">Incrémentale</SelectItem>
                    <SelectItem value="differential">Différentielle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Description de la sauvegarde..." rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Emplacement</Label>
                <Select defaultValue="cloud">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="local">Local</SelectItem>
                    <SelectItem value="cloud">Cloud</SelectItem>
                    <SelectItem value="external">Externe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Rétention (jours)</Label>
                <Input type="number" defaultValue="90" />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="encryption" defaultChecked />
                <Label htmlFor="encryption">Chiffrement</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="compression" defaultChecked />
                <Label htmlFor="compression">Compression</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBackupDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateBackup} className="bg-blue-600 hover:bg-blue-700">
              Créer la sauvegarde
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              Restaurer les données
            </DialogTitle>
            <DialogDescription>
              Attention: Cette opération remplacera les données actuelles par celles de la sauvegarde sélectionnée.
            </DialogDescription>
          </DialogHeader>
          {selectedBackup && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800">{selectedBackup.name}</h4>
                <p className="text-sm text-blue-700 mt-1">{selectedBackup.description}</p>
                <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                  <div><strong>Date:</strong> {format(selectedBackup.createdAt, "dd/MM/yyyy HH:mm")}</div>
                  <div><strong>Taille:</strong> {formatFileSize(selectedBackup.size)}</div>
                  <div><strong>Enregistrements:</strong> {selectedBackup.recordCount.toLocaleString()}</div>
                  <div><strong>Tables:</strong> {selectedBackup.tables.length}</div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Options de restauration</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="backup-before-restore" defaultChecked />
                    <Label htmlFor="backup-before-restore">Créer une sauvegarde avant restauration</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="verify-integrity" defaultChecked />
                    <Label htmlFor="verify-integrity">Vérifier l'intégrité des données</Label>
                  </div>
                </div>
              </div>
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Attention</AlertTitle>
                <AlertDescription>
                  Cette opération est irréversible. Assurez-vous d'avoir une sauvegarde récente avant de continuer.
                </AlertDescription>
              </Alert>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestoreDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleRestoreBackup} className="bg-red-600 hover:bg-red-700">
              Confirmer la restauration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Backup Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Supprimer la sauvegarde
            </AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette sauvegarde ? Cette action est irréversible.
              {selectedBackup && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <strong>{selectedBackup.name}</strong>
                  <br />
                  <span className="text-sm text-gray-600">{selectedBackup.description}</span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBackup}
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

export default DataBackupRestore;