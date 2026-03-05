import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter, // Added for AlertDialog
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
} from "@/components/ui/alert-dialog"; // Added for Revert Confirmation
import {
  CalendarIcon,
  Search,
  Filter,
  Download,
  Eye,
  Shield,
  User,
  FileText,
  Edit,
  Trash2,
  Lock,
  Unlock,
  AlertTriangle,
  History, // For snapshots or revert
  Undo2, // For revert button
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { AuditLog, FinancialSnapshot, FinancialSnapshotSummary } from '@/lib/audit/types'; // Added FinancialSnapshot types
import { useAudit } from '@/lib/audit/context';
import { useJournals } from '@/lib/journals/context'; // Added useJournals for revert
import { useToast } from '@/components/ui/use-toast'; // Added useToast

interface AuditTrailProps {
  onExport?: (entries: AuditLog[], format: "pdf" | "excel") => void;
}

const AuditTrail = ({ onExport }: AuditTrailProps) => {
  const { logs, financialSnapshots } = useAudit(); // Use audit logs and snapshots
  const { revertEntry: journalRevertEntry, entries: journalEntries } = useJournals(); // Use revertEntry and entries from journals context
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");
  const [selectedEntityType, setSelectedEntityType] = useState("all");
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({ from: undefined, to: undefined });
  const [selectedAuditLogEntry, setSelectedAuditLogEntry] = useState<AuditLog | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // States for Financial Snapshot Dialog
  const [selectedFinancialSnapshot, setSelectedFinancialSnapshot] = useState<FinancialSnapshot | null>(null);
  const [financialSnapshotDialogOpen, setFinancialSnapshotDialogOpen] = useState(false);

  // States for Revert Confirmation Dialog
  const [confirmRevertDialogOpen, setConfirmRevertDialogOpen] = useState(false);
  const [entryToRevertId, setEntryToRevertId] = useState<string | null>(null);
  const [entryToRevertLibelle, setEntryToRevertLibelle] = useState<string | null>(null);

  // Derive unique users, actions, entity types from actual logs
  const uniqueUsers = useMemo(() => Array.from(new Set(logs.map(log => log.userId))), [logs]);
  const uniqueActionTypes = useMemo(() => Array.from(new Set(logs.map(log => log.actionType))), [logs]);
  const uniqueEntityTypes = useMemo(() => Array.from(new Set(logs.map(log => log.entityType || 'N/A'))), [logs]);


  // Filter entries based on search criteria
  const filteredEntries = useMemo(() => {
    return logs.filter((entry) => {
      const entryTimestamp = parseISO(entry.timestamp);

      const matchesSearch =
        !searchTerm ||
        entry.userId.toLowerCase().includes(searchTerm.toLowerCase()) || // Search by userId for now
        entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.entityId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.actionType.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesUser = selectedUser === "all" || entry.userId === selectedUser;
      const matchesAction = selectedAction === "all" || entry.actionType === selectedAction;
      const matchesEntityType = selectedEntityType === "all" || entry.entityType === selectedEntityType;

      const matchesDateRange =
        (!dateRange.from || entryTimestamp >= dateRange.from) &&
        (!dateRange.to || entryTimestamp <= dateRange.to);

      return (
        matchesSearch &&
        matchesUser &&
        matchesAction &&
        matchesEntityType &&
        matchesDateRange
      );
    });
  }, [logs, searchTerm, selectedUser, selectedAction, selectedEntityType, dateRange]);


  const handleViewDetails = (entry: AuditLog) => {
    setSelectedAuditLogEntry(entry);
    setDetailsDialogOpen(true);
  };

  const handleViewSnapshot = (snapshotId: string) => {
    const snapshot = financialSnapshots.find(s => s.id === snapshotId);
    if (snapshot) {
      setSelectedFinancialSnapshot(snapshot);
      setFinancialSnapshotDialogOpen(true);
    } else {
      toast({
        title: "Erreur",
        description: "Snapshot financier introuvable.",
        variant: "destructive",
      });
    }
  };

  const handleRevertClick = (entryId: string, entryLibelle: string) => {
    setEntryToRevertId(entryId);
    setEntryToRevertLibelle(entryLibelle);
    setConfirmRevertDialogOpen(true);
  };

  const handleConfirmRevert = async () => {
    if (entryToRevertId) {
      try {
        const reversalId = journalRevertEntry(entryToRevertId);
        toast({
          title: "Réversion réussie",
          description: `L'écriture '${entryToRevertLibelle}' a été réversée par l'écriture #${reversalId}.`,
        });
      } catch (error: any) {
        toast({
          title: "Erreur de réversion",
          description: error.message || "Impossible de réverser l'écriture.",
          variant: "destructive",
        });
      } finally {
        setConfirmRevertDialogOpen(false);
        setEntryToRevertId(null);
        setEntryToRevertLibelle(null);
      }
    }
  };

  const handleExport = (formatType: "pdf" | "excel") => {
    onExport?.(filteredEntries, formatType);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedUser("all");
    setSelectedAction("all");
    setSelectedEntityType("all");
    setDateRange({ from: undefined, to: undefined });
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "CREATE_ENTRY":
      case "CREATE_JOURNAL":
      case "CREATE_INVOICE":
      case "CREATE_TIER":
      case "CREATE_VAT_RATE":
      case "CREATE_COMPANY":
      case "CREATE_CLIENT":
      case "CREATE_ARTICLE":
      case "CREATE_FINANCIAL_SNAPSHOT":
        return <FileText className="w-4 h-4 text-green-600" />;
      case "UPDATE_ENTRY":
      case "UPDATE_JOURNAL":
      case "UPDATE_INVOICE":
      case "UPDATE_TIER":
      case "UPDATE_VAT_RATE":
      case "UPDATE_COMPANY":
      case "UPDATE_CLIENT":
      case "UPDATE_ARTICLE":
      case "LETTER_LINES":
      case "UNLETTER_LINES":
      case "SET_DEFAULT_VAT":
      case "SET_ALLOW_NO_TAX":
      case "SET_ACTIVE_COMPANY":
      case "PERIOD_CLOSING_INITIATED":
      case "PERIOD_CLOSED":
        return <Edit className="w-4 h-4 text-blue-600" />;
      case "REMOVE_ENTRY":
      case "REMOVE_JOURNAL":
      case "REMOVE_INVOICE":
      case "REMOVE_TIER":
      case "REMOVE_VAT_RATE":
      case "REMOVE_COMPANY":
      case "REMOVE_CLIENT":
      case "REMOVE_ARTICLE":
        return <Trash2 className="w-4 h-4 text-red-600" />;
      case "REVERT_ENTRY":
        return <Undo2 className="w-4 h-4 text-orange-600" />;
      case "LOCK_PERIOD":
        return <Lock className="w-4 h-4 text-red-600" />;
      case "UNLOCK_PERIOD":
        return <Unlock className="w-4 h-4 text-green-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Journal d'Audit
          </h1>
          <p className="text-gray-600">
            Journal complet des activités système - {filteredEntries.length}{" "}
            entrée(s)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExport("pdf")}>
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={() => handleExport("excel")}>
            <Download className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres de recherche
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Rechercher par utilisateur, action, description, ID d'entité..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Date Range */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "dd/MM/yy")} -{" "}
                        {format(dateRange.to, "dd/MM/yy")}
                      </>
                    ) : (
                      format(dateRange.from, "dd/MM/yyyy")
                    )
                  ) : (
                    <span>Période</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  selected={{
                    from: dateRange.from,
                    to: dateRange.to,
                  }}
                  onSelect={(range) =>
                    setDateRange({ from: range?.from, to: range?.to })
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            {/* User Filter */}
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Utilisateur" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les utilisateurs</SelectItem>
                {uniqueUsers.map((userId) => (
                  <SelectItem key={userId} value={userId}>
                    {userId}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Action Filter */}
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger>
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les actions</SelectItem>
                {uniqueActionTypes.map((actionType) => (
                  <SelectItem key={actionType} value={actionType}>
                    {actionType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {/* Entity Type Filter */}
            <Select value={selectedEntityType} onValueChange={setSelectedEntityType}>
              <SelectTrigger>
                <SelectValue placeholder="Type d'entité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {uniqueEntityTypes.map((entityType) => (
                  <SelectItem key={entityType} value={entityType}>
                    {entityType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Reset Button */}
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Horodatage</TableHead>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Type Entité</TableHead>
                <TableHead>ID Entité</TableHead>
                <TableHead className="w-[300px]">Description</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <Shield className="h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">Aucune entrée trouvée</p>
                      <Button variant="outline" onClick={resetFilters}>
                        Réinitialiser les filtres
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <div className="text-sm">
                        {format(parseISO(entry.timestamp), "dd/MM/yyyy")}
                        <br />
                        <span className="text-gray-500">
                          {format(parseISO(entry.timestamp), "HH:mm:ss")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{entry.userId}</div>
                          {/* <div className="text-xs text-gray-500">
                            {entry.userRole} {/* userRole is not in current AuditLog }
                          </div> */}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getActionIcon(entry.actionType)}
                        <span className="font-medium">{entry.actionType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{entry.entityType || 'N/A'}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                        {entry.entityId}
                      </code>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {entry.description}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewDetails(entry)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Détails de l'entrée d'audit</DialogTitle>
            <DialogDescription>
              Informations complètes sur l'activité système
            </DialogDescription>
          </DialogHeader>
          {selectedAuditLogEntry && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Informations générales</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium">ID:</dt>
                      <dd>{selectedAuditLogEntry.id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Horodatage:</dt>
                      <dd>
                        {format(parseISO(selectedAuditLogEntry.timestamp), "dd/MM/yyyy HH:mm:ss")}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Action:</dt>
                      <dd className="flex items-center gap-1">
                        {getActionIcon(selectedAuditLogEntry.actionType)}
                        {selectedAuditLogEntry.actionType}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Utilisateur ID:</dt>
                      <dd>{selectedAuditLogEntry.userId}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Entité affectée</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium">Type:</dt>
                      <dd>{selectedAuditLogEntry.entityType || 'N/A'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">ID:</dt>
                      <dd>{selectedAuditLogEntry.entityId || 'N/A'}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm">{selectedAuditLogEntry.description}</p>
              </div>

              {/* Details (semantic linking, old/new values, etc.) */}
              {selectedAuditLogEntry.details && (
                <div>
                  <h4 className="font-medium mb-2">Détails Sémantiques</h4>
                  <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto">
                    {JSON.stringify(selectedAuditLogEntry.details, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Financial Snapshot Details Dialog */}
      <Dialog open={financialSnapshotDialogOpen} onOpenChange={setFinancialSnapshotDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Détails du Snapshot Financier</DialogTitle>
            <DialogDescription>
              Vue d'ensemble des données financières au moment du snapshot.
            </DialogDescription>
          </DialogHeader>
          {selectedFinancialSnapshot && (
            <div className="space-y-4">
              <p>
                <strong>Description:</strong> {selectedFinancialSnapshot.description}
              </p>
              <p>
                <strong>Période:</strong> {selectedFinancialSnapshot.period}
              </p>
              <p>
                <strong>Horodatage:</strong>{" "}
                {format(parseISO(selectedFinancialSnapshot.timestamp), "dd/MM/yyyy HH:mm:ss")}
              </p>
              <h5 className="font-medium mt-4">Résumé Financier</h5>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(selectedFinancialSnapshot.summary, null, 2)}
              </pre>
              {selectedFinancialSnapshot.auditLogId && (
                <p className="text-sm text-gray-600 mt-2">
                  Déclenché par AuditLog ID:{" "}
                  <code className="bg-gray-100 px-1 py-0.5 rounded">
                    {selectedFinancialSnapshot.auditLogId}
                  </code>
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Revert Dialog */}
      <AlertDialog open={confirmRevertDialogOpen} onOpenChange={setConfirmRevertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la réversion</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir réverser l'écriture comptable{" "}
              <strong>'{entryToRevertLibelle}' (ID: {entryToRevertId})</strong>?
              Une nouvelle écriture sera créée pour annuler les effets de l'originale.
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRevert}>
              Confirmer la réversion
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AuditTrail;
