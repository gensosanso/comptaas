import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  MessageSquare,
  AlertTriangle,
  CalendarIcon,
  FilterIcon,
  RefreshCwIcon,
  SearchIcon,
  UserIcon,
  FileTextIcon,
  DownloadIcon,
  PrinterIcon,
  HistoryIcon,
  ShieldCheckIcon,
  Users,
  TrendingUpIcon,
} from "lucide-react";
import { format } from "date-fns";

interface ValidationEntry {
  id: string;
  reference: string;
  description: string;
  amount: number;
  submittedBy: string;
  submittedAt: Date;
  status: "pending" | "approved" | "rejected" | "revision_requested" | "draft";
  reviewedBy?: string;
  reviewedAt?: Date;
  comments?: string;
  priority: "low" | "medium" | "high" | "urgent";
  category: string;
  journalType:
    | "purchases"
    | "sales"
    | "bank"
    | "cash"
    | "general"
    | "payroll"
    | "adjustments";
  debitAccount: string;
  creditAccount: string;
  currency: string;
  attachments?: string[];
  approvalLevel: number;
  requiredApprovalLevel: number;
  approvalHistory: ApprovalAction[];
  tags?: string[];
  fiscalPeriod: string;
  department?: string;
  project?: string;
}

interface ApprovalAction {
  id: string;
  action:
    | "submitted"
    | "approved"
    | "rejected"
    | "revision_requested"
    | "escalated";
  userId: string;
  userName: string;
  userRole: string;
  timestamp: Date;
  comments?: string;
  level: number;
}

interface ApprovalRule {
  id: string;
  name: string;
  description: string;
  conditions: {
    minAmount?: number;
    maxAmount?: number;
    categories?: string[];
    journalTypes?: string[];
    departments?: string[];
  };
  requiredApprovers: number;
  approverRoles: string[];
  escalationRules?: {
    timeoutHours: number;
    escalateToRole: string;
  };
  isActive: boolean;
}

interface ValidationStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  totalRevisionRequested: number;
  avgApprovalTime: number;
  pendingByPriority: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
  pendingByCategory: Record<string, number>;
  myPendingApprovals: number;
}

interface ValidationWorkflowProps {
  entries?: ValidationEntry[];
  approvalRules?: ApprovalRule[];
  currentUser?: {
    id: string;
    name: string;
    role: string;
    permissions: string[];
  };
  onApprove?: (entryId: string, comments?: string) => void;
  onReject?: (entryId: string, reason: string) => void;
  onRequestRevision?: (entryId: string, comments: string) => void;
  onEscalate?: (entryId: string, reason: string) => void;
  onBulkApprove?: (entryIds: string[], comments?: string) => void;
  onBulkReject?: (entryIds: string[], reason: string) => void;
  onExportReport?: (filters: any, format: "pdf" | "excel") => void;
}

const ValidationWorkflow = ({
  entries = [],
  approvalRules = [],
  currentUser = {
    id: "1",
    name: "Admin User",
    role: "supervisor",
    permissions: ["approve_entries", "reject_entries", "escalate_entries"],
  },
  onApprove,
  onReject,
  onRequestRevision,
  onEscalate,
  onBulkApprove,
  onBulkReject,
  onExportReport,
}: ValidationWorkflowProps) => {
  const [selectedEntry, setSelectedEntry] = useState<ValidationEntry | null>(
    null,
  );
  const [actionType, setActionType] = useState<
    | "approve"
    | "reject"
    | "revision"
    | "escalate"
    | "bulk_approve"
    | "bulk_reject"
    | null
  >(null);
  const [comments, setComments] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [filters, setFilters] = useState({
    dateRange: {
      from: undefined as Date | undefined,
      to: undefined as Date | undefined,
    },
    priority: "all",
    category: "all",
    journalType: "all",
    status: "all",
    assignedToMe: false,
    searchTerm: "",
    department: "all",
    amountRange: { min: "", max: "" },
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<
    "date" | "amount" | "priority" | "status"
  >("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Mock data for demonstration with enhanced fields
  const mockEntries: ValidationEntry[] =
    entries.length > 0
      ? entries
      : [
          {
            id: "1",
            reference: "JE-20231215-001",
            description:
              "Achat de matériel informatique pour le département IT",
            amount: 2500000,
            submittedBy: "Jean Dupont",
            submittedAt: new Date(2023, 11, 15, 14, 30),
            status: "pending",
            priority: "high",
            category: "Immobilisations",
            journalType: "purchases",
            debitAccount: "2441 - Matériel informatique",
            creditAccount: "5211 - Banque",
            currency: "XAF",
            approvalLevel: 0,
            requiredApprovalLevel: 2,
            approvalHistory: [
              {
                id: "1",
                action: "submitted",
                userId: "user1",
                userName: "Jean Dupont",
                userRole: "comptable",
                timestamp: new Date(2023, 11, 15, 14, 30),
                level: 0,
              },
            ],
            tags: ["IT", "Équipement"],
            fiscalPeriod: "2023",
            department: "Informatique",
            project: "Modernisation IT",
            attachments: ["facture_001.pdf", "bon_commande_001.pdf"],
          },
          {
            id: "2",
            reference: "JE-20231215-002",
            description: "Paiement de facture fournisseur - Fournitures bureau",
            amount: 750000,
            submittedBy: "Marie Martin",
            submittedAt: new Date(2023, 11, 15, 10, 15),
            status: "approved",
            reviewedBy: "Pierre Administrateur",
            reviewedAt: new Date(2023, 11, 15, 16, 45),
            comments: "Facture vérifiée et conforme",
            priority: "medium",
            category: "Achats",
            journalType: "purchases",
            debitAccount: "6241 - Fournitures de bureau",
            creditAccount: "5211 - Banque",
            currency: "XAF",
            approvalLevel: 2,
            requiredApprovalLevel: 1,
            approvalHistory: [
              {
                id: "2",
                action: "submitted",
                userId: "user2",
                userName: "Marie Martin",
                userRole: "comptable",
                timestamp: new Date(2023, 11, 15, 10, 15),
                level: 0,
              },
              {
                id: "3",
                action: "approved",
                userId: "admin1",
                userName: "Pierre Administrateur",
                userRole: "supervisor",
                timestamp: new Date(2023, 11, 15, 16, 45),
                comments: "Facture vérifiée et conforme",
                level: 1,
              },
            ],
            tags: ["Bureau", "Fournitures"],
            fiscalPeriod: "2023",
            department: "Administration",
          },
          {
            id: "3",
            reference: "JE-20231214-003",
            description: "Correction d'écriture de vente - Erreur de compte",
            amount: 1200000,
            submittedBy: "Paul Comptable",
            submittedAt: new Date(2023, 11, 14, 16, 20),
            status: "revision_requested",
            reviewedBy: "Pierre Administrateur",
            reviewedAt: new Date(2023, 11, 15, 9, 30),
            comments:
              "Merci de préciser la nature de la correction et fournir les pièces justificatives",
            priority: "medium",
            category: "Ventes",
            journalType: "sales",
            debitAccount: "5211 - Banque",
            creditAccount: "7011 - Ventes de marchandises",
            currency: "XAF",
            approvalLevel: 0,
            requiredApprovalLevel: 1,
            approvalHistory: [
              {
                id: "4",
                action: "submitted",
                userId: "user3",
                userName: "Paul Comptable",
                userRole: "comptable",
                timestamp: new Date(2023, 11, 14, 16, 20),
                level: 0,
              },
              {
                id: "5",
                action: "revision_requested",
                userId: "admin1",
                userName: "Pierre Administrateur",
                userRole: "supervisor",
                timestamp: new Date(2023, 11, 15, 9, 30),
                comments: "Merci de préciser la nature de la correction",
                level: 1,
              },
            ],
            tags: ["Correction", "Ventes"],
            fiscalPeriod: "2023",
            department: "Commercial",
          },
          {
            id: "4",
            reference: "JE-20231214-004",
            description:
              "Écriture de régularisation TVA - Déclaration mensuelle",
            amount: 380000,
            submittedBy: "Sophie Fiscal",
            submittedAt: new Date(2023, 11, 14, 11, 45),
            status: "rejected",
            reviewedBy: "Pierre Administrateur",
            reviewedAt: new Date(2023, 11, 14, 17, 10),
            comments:
              "Pièces justificatives manquantes - Déclaration TVA non jointe",
            priority: "urgent",
            category: "Fiscal",
            journalType: "adjustments",
            debitAccount: "4434 - TVA déductible",
            creditAccount: "4433 - TVA collectée",
            currency: "XAF",
            approvalLevel: 0,
            requiredApprovalLevel: 2,
            approvalHistory: [
              {
                id: "6",
                action: "submitted",
                userId: "user4",
                userName: "Sophie Fiscal",
                userRole: "comptable",
                timestamp: new Date(2023, 11, 14, 11, 45),
                level: 0,
              },
              {
                id: "7",
                action: "rejected",
                userId: "admin1",
                userName: "Pierre Administrateur",
                userRole: "supervisor",
                timestamp: new Date(2023, 11, 14, 17, 10),
                comments: "Pièces justificatives manquantes",
                level: 1,
              },
            ],
            tags: ["TVA", "Fiscal", "Urgent"],
            fiscalPeriod: "2023",
            department: "Comptabilité",
          },
          {
            id: "5",
            reference: "JE-20231216-005",
            description: "Paiement de salaires - Décembre 2023",
            amount: 15000000,
            submittedBy: "Claire RH",
            submittedAt: new Date(2023, 11, 16, 9, 0),
            status: "pending",
            priority: "urgent",
            category: "Salaires",
            journalType: "payroll",
            debitAccount: "6611 - Appointements salaires",
            creditAccount: "5211 - Banque",
            currency: "XAF",
            approvalLevel: 1,
            requiredApprovalLevel: 3,
            approvalHistory: [
              {
                id: "8",
                action: "submitted",
                userId: "user5",
                userName: "Claire RH",
                userRole: "rh",
                timestamp: new Date(2023, 11, 16, 9, 0),
                level: 0,
              },
              {
                id: "9",
                action: "approved",
                userId: "supervisor1",
                userName: "Marc Superviseur",
                userRole: "supervisor",
                timestamp: new Date(2023, 11, 16, 10, 30),
                comments: "Montants vérifiés avec la fiche de paie",
                level: 1,
              },
            ],
            tags: ["Salaires", "RH", "Mensuel"],
            fiscalPeriod: "2023",
            department: "Ressources Humaines",
          },
        ];

  // Filter and sort entries
  const filteredAndSortedEntries = mockEntries
    .filter((entry) => {
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "pending" && entry.status === "pending") ||
        (activeTab === "approved" && entry.status === "approved") ||
        (activeTab === "rejected" && entry.status === "rejected") ||
        (activeTab === "revision" && entry.status === "revision_requested") ||
        (activeTab === "my_approvals" &&
          entry.approvalLevel < entry.requiredApprovalLevel);

      const matchesFilters =
        (filters.priority === "all" || entry.priority === filters.priority) &&
        (filters.category === "all" || entry.category === filters.category) &&
        (filters.journalType === "all" ||
          entry.journalType === filters.journalType) &&
        (filters.status === "all" || entry.status === filters.status) &&
        (filters.department === "all" ||
          entry.department === filters.department) &&
        (!filters.assignedToMe ||
          entry.approvalLevel < entry.requiredApprovalLevel) &&
        (!filters.searchTerm ||
          entry.reference
            .toLowerCase()
            .includes(filters.searchTerm.toLowerCase()) ||
          entry.description
            .toLowerCase()
            .includes(filters.searchTerm.toLowerCase()) ||
          entry.submittedBy
            .toLowerCase()
            .includes(filters.searchTerm.toLowerCase())) &&
        (!filters.amountRange.min ||
          entry.amount >= parseFloat(filters.amountRange.min)) &&
        (!filters.amountRange.max ||
          entry.amount <= parseFloat(filters.amountRange.max)) &&
        (!filters.dateRange.from ||
          entry.submittedAt >= filters.dateRange.from) &&
        (!filters.dateRange.to || entry.submittedAt <= filters.dateRange.to);

      return matchesTab && matchesFilters;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case "date":
          comparison = a.submittedAt.getTime() - b.submittedAt.getTime();
          break;
        case "amount":
          comparison = a.amount - b.amount;
          break;
        case "priority":
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

  const handleAction = (entry: ValidationEntry, action: string) => {
    setSelectedEntry(entry);
    setActionType(action as "approve" | "reject" | "revision" | "escalate");
    setComments("");
    setDialogOpen(true);
  };

  const handleBulkAction = (action: "bulk_approve" | "bulk_reject") => {
    if (selectedEntries.length === 0) return;
    setActionType(action);
    setComments("");
    setDialogOpen(true);
  };

  const toggleEntrySelection = (entryId: string) => {
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId],
    );
  };

  const selectAllEntries = () => {
    const selectableEntries = filteredAndSortedEntries
      .filter((entry) => entry.status === "pending" && canApproveEntry(entry))
      .map((entry) => entry.id);
    setSelectedEntries(selectableEntries);
  };

  const clearSelection = () => {
    setSelectedEntries([]);
  };

  const confirmAction = () => {
    if (actionType === "bulk_approve" || actionType === "bulk_reject") {
      if (selectedEntries.length === 0) return;

      if (actionType === "bulk_approve") {
        onBulkApprove?.(selectedEntries, comments);
      } else {
        onBulkReject?.(selectedEntries, comments);
      }

      setSelectedEntries([]);
    } else {
      if (!selectedEntry) return;

      switch (actionType) {
        case "approve":
          onApprove?.(selectedEntry.id, comments);
          break;
        case "reject":
          onReject?.(selectedEntry.id, comments);
          break;
        case "revision":
          onRequestRevision?.(selectedEntry.id, comments);
          break;
        case "escalate":
          onEscalate?.(selectedEntry.id, comments);
          break;
      }

      setSelectedEntry(null);
    }

    setDialogOpen(false);
    setActionType(null);
    setComments("");
  };

  const canApproveEntry = (entry: ValidationEntry): boolean => {
    return (
      entry.status === "pending" &&
      entry.approvalLevel < entry.requiredApprovalLevel &&
      currentUser.permissions.includes("approve_entries")
    );
  };

  const canRejectEntry = (entry: ValidationEntry): boolean => {
    return (
      (entry.status === "pending" || entry.status === "revision_requested") &&
      currentUser.permissions.includes("reject_entries")
    );
  };

  const canEscalateEntry = (entry: ValidationEntry): boolean => {
    return (
      entry.status === "pending" &&
      currentUser.permissions.includes("escalate_entries")
    );
  };

  const resetFilters = () => {
    setFilters({
      dateRange: { from: undefined, to: undefined },
      priority: "all",
      category: "all",
      journalType: "all",
      status: "all",
      assignedToMe: false,
      searchTerm: "",
      department: "all",
      amountRange: { min: "", max: "" },
    });
  };

  const exportReport = (format: "pdf" | "excel") => {
    onExportReport?.(filters, format);
  };

  const getStatusBadge = (status: ValidationEntry["status"]) => {
    switch (status) {
      case "draft":
        return (
          <Badge className="bg-gray-100 text-gray-800 border-gray-300">
            <FileTextIcon className="w-3 h-3 mr-1" />
            Brouillon
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Clock className="w-3 h-3 mr-1" />
            En attente
          </Badge>
        );
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approuvé
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            Rejeté
          </Badge>
        );
      case "revision_requested":
        return (
          <Badge className="bg-orange-100 text-orange-800 border-orange-300">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Révision demandée
          </Badge>
        );
    }
  };

  const getPriorityBadge = (priority: ValidationEntry["priority"]) => {
    switch (priority) {
      case "urgent":
        return (
          <Badge className="bg-red-600 text-white text-xs animate-pulse">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Urgent
          </Badge>
        );
      case "high":
        return (
          <Badge variant="destructive" className="text-xs">
            <TrendingUpIcon className="w-3 h-3 mr-1" />
            Haute
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-500 text-white text-xs">Moyenne</Badge>
        );
      case "low":
        return (
          <Badge variant="secondary" className="text-xs">
            Basse
          </Badge>
        );
    }
  };

  const getApprovalProgress = (entry: ValidationEntry) => {
    const progress = (entry.approvalLevel / entry.requiredApprovalLevel) * 100;
    return (
      <div className="flex items-center gap-2">
        <div className="w-16 bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs text-gray-600">
          {entry.approvalLevel}/{entry.requiredApprovalLevel}
        </span>
      </div>
    );
  };

  const formatAmount = (amount: number, currency: string = "XAF") => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  // Calculate statistics
  const stats: ValidationStats = {
    totalPending: mockEntries.filter((e) => e.status === "pending").length,
    totalApproved: mockEntries.filter((e) => e.status === "approved").length,
    totalRejected: mockEntries.filter((e) => e.status === "rejected").length,
    totalRevisionRequested: mockEntries.filter(
      (e) => e.status === "revision_requested",
    ).length,
    avgApprovalTime: 2.5, // hours
    pendingByPriority: {
      urgent: mockEntries.filter(
        (e) => e.status === "pending" && e.priority === "urgent",
      ).length,
      high: mockEntries.filter(
        (e) => e.status === "pending" && e.priority === "high",
      ).length,
      medium: mockEntries.filter(
        (e) => e.status === "pending" && e.priority === "medium",
      ).length,
      low: mockEntries.filter(
        (e) => e.status === "pending" && e.priority === "low",
      ).length,
    },
    pendingByCategory: mockEntries
      .filter((e) => e.status === "pending")
      .reduce(
        (acc, entry) => {
          acc[entry.category] = (acc[entry.category] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      ),
    myPendingApprovals: mockEntries.filter(
      (e) =>
        e.status === "pending" && e.approvalLevel < e.requiredApprovalLevel,
    ).length,
  };

  const pendingCount = stats.totalPending;
  const revisionCount = stats.totalRevisionRequested;
  const approvedCount = stats.totalApproved;
  const rejectedCount = stats.totalRejected;
  const myPendingCount = stats.myPendingApprovals;

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
            Workflow de Validation
          </h1>
          <p className="text-gray-600 mt-2">
            Gestion des approbations d'écritures comptables selon les règles
            OHADA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportReport("pdf")}
          >
            <PrinterIcon className="h-4 w-4 mr-2" />
            Rapport PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportReport("excel")}
          >
            <DownloadIcon className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Mes approbations
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {myPendingCount}
                </p>
              </div>
              <UserIcon className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {pendingCount}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Révisions</p>
                <p className="text-2xl font-bold text-orange-600">
                  {revisionCount}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Approuvées</p>
                <p className="text-2xl font-bold text-green-600">
                  {approvedCount}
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
                <p className="text-sm font-medium text-gray-600">Rejetées</p>
                <p className="text-2xl font-bold text-red-600">
                  {rejectedCount}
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
                <p className="text-sm font-medium text-gray-600">Temps moyen</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.avgApprovalTime}h
                </p>
              </div>
              <HistoryIcon className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex justify-between items-center">
          <TabsList className="grid w-auto grid-cols-6">
            <TabsTrigger value="pending">
              En attente ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="my_approvals">
              Mes approbations ({myPendingCount})
            </TabsTrigger>
            <TabsTrigger value="revision">
              Révisions ({revisionCount})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approuvées ({approvedCount})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejetées ({rejectedCount})
            </TabsTrigger>
            <TabsTrigger value="all">Toutes</TabsTrigger>
          </TabsList>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FilterIcon className="h-4 w-4 mr-2" />
              Filtres
            </Button>
            {selectedEntries.length > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("bulk_approve")}
                  className="text-green-600 border-green-300 hover:bg-green-50"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approuver ({selectedEntries.length})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("bulk_reject")}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Rejeter ({selectedEntries.length})
                </Button>
                <Button variant="ghost" size="sm" onClick={clearSelection}>
                  Annuler sélection
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FilterIcon className="h-5 w-5" />
                Filtres avancés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search */}
                <div className="space-y-2">
                  <Label>Recherche</Label>
                  <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Référence, description..."
                      value={filters.searchTerm}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          searchTerm: e.target.value,
                        }))
                      }
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Priority Filter */}
                <div className="space-y-2">
                  <Label>Priorité</Label>
                  <Select
                    value={filters.priority}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, priority: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les priorités" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les priorités</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="low">Basse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Category Filter */}
                <div className="space-y-2">
                  <Label>Catégorie</Label>
                  <Select
                    value={filters.category}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, category: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Toutes les catégories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les catégories</SelectItem>
                      <SelectItem value="Immobilisations">
                        Immobilisations
                      </SelectItem>
                      <SelectItem value="Achats">Achats</SelectItem>
                      <SelectItem value="Ventes">Ventes</SelectItem>
                      <SelectItem value="Fiscal">Fiscal</SelectItem>
                      <SelectItem value="Salaires">Salaires</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Department Filter */}
                <div className="space-y-2">
                  <Label>Département</Label>
                  <Select
                    value={filters.department}
                    onValueChange={(value) =>
                      setFilters((prev) => ({ ...prev, department: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Tous les départements" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les départements</SelectItem>
                      <SelectItem value="Informatique">Informatique</SelectItem>
                      <SelectItem value="Administration">
                        Administration
                      </SelectItem>
                      <SelectItem value="Commercial">Commercial</SelectItem>
                      <SelectItem value="Comptabilité">Comptabilité</SelectItem>
                      <SelectItem value="Ressources Humaines">
                        Ressources Humaines
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount Range */}
                <div className="space-y-2">
                  <Label>Montant minimum</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={filters.amountRange.min}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        amountRange: {
                          ...prev.amountRange,
                          min: e.target.value,
                        },
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Montant maximum</Label>
                  <Input
                    type="number"
                    placeholder="Illimité"
                    value={filters.amountRange.max}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        amountRange: {
                          ...prev.amountRange,
                          max: e.target.value,
                        },
                      }))
                    }
                  />
                </div>

                {/* Date Range */}
                <div className="space-y-2">
                  <Label>Date de début</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.dateRange.from
                          ? format(filters.dateRange.from, "dd/MM/yyyy")
                          : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.dateRange.from}
                        onSelect={(date) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, from: date },
                          }))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>Date de fin</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.dateRange.to
                          ? format(filters.dateRange.to, "dd/MM/yyyy")
                          : "Sélectionner"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.dateRange.to}
                        onSelect={(date) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, to: date },
                          }))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCwIcon className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
                <Button onClick={() => setShowFilters(false)}>
                  Appliquer les filtres
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Validation Queue */}
        <TabsContent value={activeTab}>
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  File d'attente de validation
                  <Badge variant="secondary">
                    {filteredAndSortedEntries.length}
                  </Badge>
                </CardTitle>

                <div className="flex items-center gap-2">
                  <Label className="text-sm">Trier par:</Label>
                  <Select
                    value={sortBy}
                    onValueChange={(value) => setSortBy(value as any)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="amount">Montant</SelectItem>
                      <SelectItem value="priority">Priorité</SelectItem>
                      <SelectItem value="status">Statut</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                  >
                    {sortOrder === "asc" ? "↑" : "↓"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredAndSortedEntries.length > 0 && (
                <div className="mb-4 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        selectedEntries.length ===
                          filteredAndSortedEntries.filter(
                            (e) => e.status === "pending" && canApproveEntry(e),
                          ).length &&
                        filteredAndSortedEntries.filter(
                          (e) => e.status === "pending" && canApproveEntry(e),
                        ).length > 0
                      }
                      onChange={(e) =>
                        e.target.checked ? selectAllEntries() : clearSelection()
                      }
                      className="rounded"
                    />
                    <Label className="text-sm">Sélectionner tout</Label>
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedEntries.length} élément(s) sélectionné(s)
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Référence</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Soumis par</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Priorité</TableHead>
                      <TableHead>Progression</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAndSortedEntries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <FileTextIcon className="h-12 w-12 text-gray-400" />
                            <p className="text-gray-500">
                              Aucune écriture trouvée
                            </p>
                            <Button variant="outline" onClick={resetFilters}>
                              Réinitialiser les filtres
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAndSortedEntries.map((entry) => (
                        <TableRow
                          key={entry.id}
                          className={`hover:bg-gray-50 ${selectedEntries.includes(entry.id) ? "bg-blue-50" : ""}`}
                        >
                          <TableCell>
                            {entry.status === "pending" &&
                              canApproveEntry(entry) && (
                                <input
                                  type="checkbox"
                                  checked={selectedEntries.includes(entry.id)}
                                  onChange={() =>
                                    toggleEntrySelection(entry.id)
                                  }
                                  className="rounded"
                                />
                              )}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {entry.reference}
                              </code>
                              {entry.tags && entry.tags.length > 0 && (
                                <div className="flex gap-1">
                                  {entry.tags.slice(0, 2).map((tag, index) => (
                                    <Badge
                                      key={index}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <div className="space-y-1">
                              <p className="truncate font-medium">
                                {entry.description}
                              </p>
                              <div className="text-xs text-gray-500">
                                <span className="font-medium">
                                  {entry.category}
                                </span>
                                {entry.department && ` • ${entry.department}`}
                              </div>
                              <div className="text-xs text-gray-400">
                                {entry.debitAccount.split(" - ")[0]} →{" "}
                                {entry.creditAccount.split(" - ")[0]}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="text-right">
                              <div className="font-semibold">
                                {formatAmount(entry.amount, entry.currency)}
                              </div>
                              <div className="text-xs text-gray-500">
                                {entry.currency}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <UserIcon className="h-4 w-4 text-gray-400" />
                              <div className="text-sm">
                                <div className="font-medium">
                                  {entry.submittedBy}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {entry.approvalHistory[0]?.userRole}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>
                                {format(entry.submittedAt, "dd/MM/yyyy")}
                              </div>
                              <div className="text-xs text-gray-500">
                                {format(entry.submittedAt, "HH:mm")}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {getPriorityBadge(entry.priority)}
                          </TableCell>
                          <TableCell>{getApprovalProgress(entry)}</TableCell>
                          <TableCell>{getStatusBadge(entry.status)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {canApproveEntry(entry) && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                  onClick={() => handleAction(entry, "approve")}
                                  title="Approuver"
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                              )}
                              {entry.status === "pending" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-orange-600 border-orange-300 hover:bg-orange-50"
                                  onClick={() =>
                                    handleAction(entry, "revision")
                                  }
                                  title="Demander révision"
                                >
                                  <MessageSquare className="h-3 w-3" />
                                </Button>
                              )}
                              {canRejectEntry(entry) && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                  onClick={() => handleAction(entry, "reject")}
                                  title="Rejeter"
                                >
                                  <XCircle className="h-3 w-3" />
                                </Button>
                              )}
                              {canEscalateEntry(entry) && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 text-purple-600 border-purple-300 hover:bg-purple-50"
                                  onClick={() =>
                                    handleAction(entry, "escalate")
                                  }
                                  title="Escalader"
                                >
                                  <TrendingUpIcon className="h-3 w-3" />
                                </Button>
                              )}
                              {(entry.status === "approved" ||
                                entry.status === "rejected") && (
                                <div className="text-xs text-gray-500 max-w-24">
                                  <div className="font-medium">
                                    {entry.reviewedBy}
                                  </div>
                                  <div>
                                    {entry.reviewedAt &&
                                      format(entry.reviewedAt, "dd/MM HH:mm")}
                                  </div>
                                </div>
                              )}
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
      </Tabs>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionType === "approve" && (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Approuver l'écriture
                </>
              )}
              {actionType === "reject" && (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  Rejeter l'écriture
                </>
              )}
              {actionType === "revision" && (
                <>
                  <MessageSquare className="h-5 w-5 text-orange-600" />
                  Demander une révision
                </>
              )}
              {actionType === "escalate" && (
                <>
                  <TrendingUpIcon className="h-5 w-5 text-purple-600" />
                  Escalader l'écriture
                </>
              )}
              {actionType === "bulk_approve" && (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Approbation en lot
                </>
              )}
              {actionType === "bulk_reject" && (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  Rejet en lot
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {actionType === "bulk_approve" || actionType === "bulk_reject" ? (
                <div>
                  <p>
                    Vous êtes sur le point de traiter{" "}
                    <strong>{selectedEntries.length}</strong> écriture(s) en
                    lot.
                  </p>
                  <div className="mt-2 max-h-32 overflow-y-auto">
                    {selectedEntries.map((entryId) => {
                      const entry = mockEntries.find((e) => e.id === entryId);
                      return entry ? (
                        <div key={entryId} className="text-sm py-1">
                          <code className="bg-gray-100 px-1 rounded">
                            {entry.reference}
                          </code>{" "}
                          - {entry.description}
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              ) : selectedEntry ? (
                <div className="space-y-3">
                  <div>
                    <strong>Référence:</strong> {selectedEntry.reference}
                  </div>
                  <div>
                    <strong>Description:</strong> {selectedEntry.description}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Montant:</strong>{" "}
                      {formatAmount(
                        selectedEntry.amount,
                        selectedEntry.currency,
                      )}
                    </div>
                    <div>
                      <strong>Soumis par:</strong> {selectedEntry.submittedBy}
                    </div>
                    <div>
                      <strong>Catégorie:</strong> {selectedEntry.category}
                    </div>
                    <div>
                      <strong>Priorité:</strong> {selectedEntry.priority}
                    </div>
                  </div>

                  {selectedEntry.approvalHistory.length > 0 && (
                    <div>
                      <strong>Historique des approbations:</strong>
                      <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                        {selectedEntry.approvalHistory.map((action) => (
                          <div
                            key={action.id}
                            className="text-sm bg-gray-50 p-2 rounded"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-medium">
                                  {action.userName}
                                </span>
                                <span className="text-gray-500">
                                  {" "}
                                  ({action.userRole})
                                </span>
                              </div>
                              <span className="text-xs text-gray-500">
                                {format(action.timestamp, "dd/MM/yyyy HH:mm")}
                              </span>
                            </div>
                            <div className="mt-1">
                              <Badge variant="secondary" className="text-xs">
                                {action.action === "submitted" && "Soumis"}
                                {action.action === "approved" && "Approuvé"}
                                {action.action === "rejected" && "Rejeté"}
                                {action.action === "revision_requested" &&
                                  "Révision demandée"}
                                {action.action === "escalated" && "Escaladé"}
                              </Badge>
                              {action.comments && (
                                <p className="text-xs text-gray-600 mt-1">
                                  {action.comments}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="comments">
                {actionType === "approve" || actionType === "bulk_approve"
                  ? "Commentaires (optionnel)"
                  : "Commentaires *"}
              </Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={
                  actionType === "approve" || actionType === "bulk_approve"
                    ? "Commentaires sur l'approbation..."
                    : actionType === "reject" || actionType === "bulk_reject"
                      ? "Raison du rejet..."
                      : actionType === "revision"
                        ? "Commentaires pour la révision..."
                        : "Raison de l'escalade..."
                }
                rows={4}
              />
            </div>

            {(actionType === "approve" || actionType === "bulk_approve") && (
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-medium">Information d'approbation</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  Cette action approuvera{" "}
                  {actionType === "bulk_approve"
                    ? "les écritures sélectionnées"
                    : "l'écriture"}{" "}
                  et
                  {actionType === "bulk_approve" ? "les" : "la"} rendra
                  disponible{actionType === "bulk_approve" ? "s" : ""} pour
                  comptabilisation.
                </p>
              </div>
            )}

            {(actionType === "reject" || actionType === "bulk_reject") && (
              <div className="bg-red-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <XCircle className="h-4 w-4" />
                  <span className="font-medium">Attention - Rejet</span>
                </div>
                <p className="text-sm text-red-700 mt-1">
                  Cette action rejettera définitivement{" "}
                  {actionType === "bulk_reject"
                    ? "les écritures sélectionnées"
                    : "l'écriture"}
                  .{actionType === "bulk_reject" ? "Elles" : "Elle"} devr
                  {actionType === "bulk_reject" ? "ont" : "a"} être resoumise
                  {actionType === "bulk_reject" ? "s" : ""} après correction.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={confirmAction}
              disabled={
                (actionType === "reject" ||
                  actionType === "bulk_reject" ||
                  actionType === "revision" ||
                  actionType === "escalate") &&
                !comments.trim()
              }
              className={
                actionType === "approve" || actionType === "bulk_approve"
                  ? "bg-green-600 hover:bg-green-700"
                  : actionType === "reject" || actionType === "bulk_reject"
                    ? "bg-red-600 hover:bg-red-700"
                    : actionType === "revision"
                      ? "bg-orange-600 hover:bg-orange-700"
                      : "bg-purple-600 hover:bg-purple-700"
              }
            >
              {actionType === "approve" && "Approuver"}
              {actionType === "reject" && "Rejeter"}
              {actionType === "revision" && "Demander révision"}
              {actionType === "escalate" && "Escalader"}
              {actionType === "bulk_approve" &&
                `Approuver ${selectedEntries.length} écriture(s)`}
              {actionType === "bulk_reject" &&
                `Rejeter ${selectedEntries.length} écriture(s)`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ValidationWorkflow;
