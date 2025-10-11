import React, { useState } from "react";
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
} from "@/components/ui/dialog";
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
} from "lucide-react";
import { format } from "date-fns";

interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  entityReference?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  severity: "low" | "medium" | "high" | "critical";
  category: string;
  description: string;
}

interface AuditTrailProps {
  entries?: AuditLogEntry[];
  onExport?: (entries: AuditLogEntry[], format: "pdf" | "excel") => void;
}

const AuditTrail = ({ entries = [], onExport }: AuditTrailProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");
  const [selectedAction, setSelectedAction] = useState("all");
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({ from: undefined, to: undefined });
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(
    null,
  );
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  // Mock data for demonstration
  const mockEntries: AuditLogEntry[] =
    entries.length > 0
      ? entries
      : [
          {
            id: "1",
            timestamp: new Date(2023, 11, 15, 14, 30, 25),
            userId: "user001",
            userName: "Jean Dupont",
            userRole: "Comptable",
            action: "CREATE",
            entityType: "JournalEntry",
            entityId: "JE-20231215-001",
            entityReference: "JE-20231215-001",
            newValues: {
              description: "Achat de matériel informatique",
              amount: 2500000,
              debitAccount: "2441",
              creditAccount: "5211",
            },
            ipAddress: "192.168.1.100",
            userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            sessionId: "sess_abc123",
            severity: "medium",
            category: "Transactions",
            description: "Création d'une nouvelle écriture comptable",
          },
          {
            id: "2",
            timestamp: new Date(2023, 11, 15, 16, 45, 12),
            userId: "admin001",
            userName: "Pierre Administrateur",
            userRole: "Administrateur",
            action: "APPROVE",
            entityType: "JournalEntry",
            entityId: "JE-20231215-001",
            entityReference: "JE-20231215-001",
            oldValues: { status: "pending" },
            newValues: { status: "approved", approvedBy: "admin001" },
            ipAddress: "192.168.1.50",
            userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            sessionId: "sess_def456",
            severity: "high",
            category: "Validation",
            description: "Approbation d'une écriture comptable",
          },
          {
            id: "3",
            timestamp: new Date(2023, 11, 15, 17, 20, 45),
            userId: "user002",
            userName: "Marie Martin",
            userRole: "Comptable",
            action: "UPDATE",
            entityType: "JournalEntry",
            entityId: "JE-20231214-003",
            entityReference: "JE-20231214-003",
            oldValues: {
              description: "Correction d'écriture de vente",
              amount: 1200000,
            },
            newValues: {
              description: "Correction d'écriture de vente - Facture F2023-456",
              amount: 1200000,
            },
            ipAddress: "192.168.1.120",
            userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
            sessionId: "sess_ghi789",
            severity: "medium",
            category: "Transactions",
            description: "Modification de la description d'une écriture",
          },
          {
            id: "4",
            timestamp: new Date(2023, 11, 15, 18, 10, 30),
            userId: "admin001",
            userName: "Pierre Administrateur",
            userRole: "Administrateur",
            action: "LOCK_PERIOD",
            entityType: "FiscalPeriod",
            entityId: "2022",
            entityReference: "Exercice 2022",
            oldValues: { status: "closed" },
            newValues: {
              status: "locked",
              lockReason: "Période verrouillée après audit externe",
            },
            ipAddress: "192.168.1.50",
            userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            sessionId: "sess_def456",
            severity: "critical",
            category: "Administration",
            description: "Verrouillage d'une période comptable",
          },
          {
            id: "5",
            timestamp: new Date(2023, 11, 14, 11, 25, 18),
            userId: "user003",
            userName: "Paul Comptable",
            userRole: "Comptable",
            action: "DELETE",
            entityType: "JournalEntry",
            entityId: "JE-20231214-002",
            entityReference: "JE-20231214-002",
            oldValues: {
              description: "Écriture de test",
              amount: 100000,
              status: "draft",
            },
            ipAddress: "192.168.1.110",
            userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            sessionId: "sess_jkl012",
            severity: "low",
            category: "Transactions",
            description: "Suppression d'une écriture en brouillon",
          },
        ];

  // Filter entries based on search criteria
  const filteredEntries = mockEntries.filter((entry) => {
    const matchesSearch =
      !searchTerm ||
      entry.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.entityReference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.action.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesUser = selectedUser === "all" || entry.userId === selectedUser;
    const matchesAction =
      selectedAction === "all" || entry.action === selectedAction;
    const matchesSeverity =
      selectedSeverity === "all" || entry.severity === selectedSeverity;
    const matchesCategory =
      selectedCategory === "all" || entry.category === selectedCategory;

    const matchesDateRange =
      (!dateRange.from || entry.timestamp >= dateRange.from) &&
      (!dateRange.to || entry.timestamp <= dateRange.to);

    return (
      matchesSearch &&
      matchesUser &&
      matchesAction &&
      matchesSeverity &&
      matchesCategory &&
      matchesDateRange
    );
  });

  const handleViewDetails = (entry: AuditLogEntry) => {
    setSelectedEntry(entry);
    setDetailsDialogOpen(true);
  };

  const handleExport = (format: "pdf" | "excel") => {
    onExport?.(filteredEntries, format);
  };

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedUser("all");
    setSelectedAction("all");
    setSelectedSeverity("all");
    setSelectedCategory("all");
    setDateRange({ from: undefined, to: undefined });
  };

  const getSeverityBadge = (severity: AuditLogEntry["severity"]) => {
    switch (severity) {
      case "low":
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-300">
            Faible
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            Moyen
          </Badge>
        );
      case "high":
        return (
          <Badge className="bg-orange-100 text-orange-800 border-orange-300">
            Élevé
          </Badge>
        );
      case "critical":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            Critique
          </Badge>
        );
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE":
        return <FileText className="w-4 h-4 text-green-600" />;
      case "UPDATE":
        return <Edit className="w-4 h-4 text-blue-600" />;
      case "DELETE":
        return <Trash2 className="w-4 h-4 text-red-600" />;
      case "APPROVE":
        return <Shield className="w-4 h-4 text-green-600" />;
      case "REJECT":
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case "LOCK_PERIOD":
        return <Lock className="w-4 h-4 text-red-600" />;
      case "UNLOCK_PERIOD":
        return <Unlock className="w-4 h-4 text-orange-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const uniqueUsers = Array.from(
    new Set(mockEntries.map((entry) => entry.userId)),
  ).map((userId) => {
    const entry = mockEntries.find((e) => e.userId === userId);
    return { id: userId, name: entry?.userName || userId };
  });

  const uniqueActions = Array.from(
    new Set(mockEntries.map((entry) => entry.action)),
  );

  const uniqueCategories = Array.from(
    new Set(mockEntries.map((entry) => entry.category)),
  );

  return (
    <div className="space-y-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Audit Trail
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
              placeholder="Rechercher par utilisateur, action, description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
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
                {uniqueUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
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
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Severity Filter */}
            <Select
              value={selectedSeverity}
              onValueChange={setSelectedSeverity}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sévérité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les sévérités</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
                <SelectItem value="medium">Moyen</SelectItem>
                <SelectItem value="high">Élevé</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger>
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
                {uniqueCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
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
                <TableHead>Entité</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Sévérité</TableHead>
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
                        {format(entry.timestamp, "dd/MM/yyyy")}
                        <br />
                        <span className="text-gray-500">
                          {format(entry.timestamp, "HH:mm:ss")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{entry.userName}</div>
                          <div className="text-xs text-gray-500">
                            {entry.userRole}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getActionIcon(entry.action)}
                        <span className="font-medium">{entry.action}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{entry.entityType}</div>
                        {entry.entityReference && (
                          <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                            {entry.entityReference}
                          </code>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {entry.description}
                    </TableCell>
                    <TableCell>{getSeverityBadge(entry.severity)}</TableCell>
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
          {selectedEntry && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Informations générales</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium">ID:</dt>
                      <dd>{selectedEntry.id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Horodatage:</dt>
                      <dd>
                        {format(selectedEntry.timestamp, "dd/MM/yyyy HH:mm:ss")}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Action:</dt>
                      <dd className="flex items-center gap-1">
                        {getActionIcon(selectedEntry.action)}
                        {selectedEntry.action}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Sévérité:</dt>
                      <dd>{getSeverityBadge(selectedEntry.severity)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Catégorie:</dt>
                      <dd>{selectedEntry.category}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Utilisateur</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium">Nom:</dt>
                      <dd>{selectedEntry.userName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Rôle:</dt>
                      <dd>{selectedEntry.userRole}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">ID utilisateur:</dt>
                      <dd>{selectedEntry.userId}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Adresse IP:</dt>
                      <dd>{selectedEntry.ipAddress}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Session:</dt>
                      <dd>{selectedEntry.sessionId}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Entity Information */}
              <div>
                <h4 className="font-medium mb-2">Entité affectée</h4>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="font-medium">Type:</dt>
                    <dd>{selectedEntry.entityType}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="font-medium">ID:</dt>
                    <dd>{selectedEntry.entityId}</dd>
                  </div>
                  {selectedEntry.entityReference && (
                    <div className="flex justify-between col-span-2">
                      <dt className="font-medium">Référence:</dt>
                      <dd>
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                          {selectedEntry.entityReference}
                        </code>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Changes */}
              {(selectedEntry.oldValues || selectedEntry.newValues) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedEntry.oldValues && (
                    <div>
                      <h4 className="font-medium mb-2 text-red-600">
                        Anciennes valeurs
                      </h4>
                      <pre className="bg-red-50 p-3 rounded text-xs overflow-auto">
                        {JSON.stringify(selectedEntry.oldValues, null, 2)}
                      </pre>
                    </div>
                  )}
                  {selectedEntry.newValues && (
                    <div>
                      <h4 className="font-medium mb-2 text-green-600">
                        Nouvelles valeurs
                      </h4>
                      <pre className="bg-green-50 p-3 rounded text-xs overflow-auto">
                        {JSON.stringify(selectedEntry.newValues, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Technical Details */}
              <div>
                <h4 className="font-medium mb-2">Détails techniques</h4>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="font-medium">User Agent:</dt>
                    <dd className="text-xs text-gray-600 break-all">
                      {selectedEntry.userAgent}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium">Description:</dt>
                    <dd>{selectedEntry.description}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AuditTrail;
