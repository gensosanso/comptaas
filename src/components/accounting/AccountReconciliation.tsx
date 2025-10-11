import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
  Search,
  Filter,
  Download,
  Eye,
  Link,
  Unlink,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Calculator,
  TrendingUp,
  Users,
  Calendar,
  RefreshCw,
  Settings,
} from "lucide-react";
import { format } from "date-fns";

interface ReconciliationEntry {
  id: string;
  reference: string;
  date: Date;
  description: string;
  debitAmount: number;
  creditAmount: number;
  balance: number;
  account: string;
  accountName: string;
  thirdParty?: string;
  thirdPartyName?: string;
  documentRef?: string;
  isReconciled: boolean;
  reconciledWith?: string[];
  reconciledBy?: string;
  reconciledAt?: Date;
  reconciledComments?: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  agingDays: number;
  currency: string;
}

interface ReconciliationRule {
  id: string;
  name: string;
  description: string;
  accountPattern: string;
  autoReconcile: boolean;
  toleranceAmount: number;
  tolerancePercentage: number;
  matchingCriteria: {
    amount: boolean;
    reference: boolean;
    thirdParty: boolean;
    date: boolean;
    dateRange: number; // days
  };
  isActive: boolean;
}

interface ReconciliationStats {
  totalEntries: number;
  reconciledEntries: number;
  unreconciledEntries: number;
  reconciledAmount: number;
  unreconciledAmount: number;
  avgReconciliationTime: number;
  entriesByAge: {
    current: number;
    days30: number;
    days60: number;
    days90: number;
    over90: number;
  };
  entriesByPriority: {
    urgent: number;
    high: number;
    medium: number;
    low: number;
  };
}

interface AccountReconciliationProps {
  entries?: ReconciliationEntry[];
  rules?: ReconciliationRule[];
  onReconcile?: (entryIds: string[], comments?: string) => void;
  onUnreconcile?: (entryIds: string[], reason: string) => void;
  onAutoReconcile?: (accountId: string, ruleId: string) => void;
  onExportReport?: (filters: any, format: "pdf" | "excel") => void;
}

const AccountReconciliation = ({
  entries = [],
  rules = [],
  onReconcile,
  onUnreconcile,
  onAutoReconcile,
  onExportReport,
}: AccountReconciliationProps) => {
  const [selectedAccount, setSelectedAccount] = useState<string>("all");
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [reconcileDialogOpen, setReconcileDialogOpen] = useState(false);
  const [unreconcileDialogOpen, setUnreconcileDialogOpen] = useState(false);
  const [comments, setComments] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    category: "all",
    agingPeriod: "all",
    amountRange: { min: "", max: "" },
  });
  const [activeTab, setActiveTab] = useState("reconciliation");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Mock data for demonstration
  const mockEntries: ReconciliationEntry[] =
    entries.length > 0
      ? entries
      : [
          {
            id: "1",
            reference: "FAC-2023-001",
            date: new Date(2023, 11, 15),
            description: "Facture client ABC SARL",
            debitAmount: 1200000,
            creditAmount: 0,
            balance: 1200000,
            account: "4111",
            accountName: "Clients - Factures à établir",
            thirdParty: "CLI001",
            thirdPartyName: "ABC SARL",
            documentRef: "FAC-2023-001",
            isReconciled: false,
            category: "Clients",
            priority: "high",
            agingDays: 15,
            currency: "XAF",
          },
          {
            id: "2",
            reference: "REG-2023-001",
            date: new Date(2023, 11, 20),
            description: "Règlement client ABC SARL",
            debitAmount: 0,
            creditAmount: 1200000,
            balance: -1200000,
            account: "5211",
            accountName: "Banque",
            thirdParty: "CLI001",
            thirdPartyName: "ABC SARL",
            documentRef: "REG-2023-001",
            isReconciled: false,
            category: "Banque",
            priority: "high",
            agingDays: 10,
            currency: "XAF",
          },
          {
            id: "3",
            reference: "FAC-2023-002",
            date: new Date(2023, 10, 25),
            description: "Facture fournisseur XYZ Ltd",
            debitAmount: 0,
            creditAmount: 850000,
            balance: -850000,
            account: "4011",
            accountName: "Fournisseurs",
            thirdParty: "FOU001",
            thirdPartyName: "XYZ Ltd",
            documentRef: "FAC-2023-002",
            isReconciled: true,
            reconciledWith: ["4"],
            reconciledBy: "Admin User",
            reconciledAt: new Date(2023, 11, 1),
            reconciledComments: "Lettrage automatique - montant exact",
            category: "Fournisseurs",
            priority: "medium",
            agingDays: 35,
            currency: "XAF",
          },
          {
            id: "4",
            reference: "PAI-2023-002",
            date: new Date(2023, 11, 1),
            description: "Paiement fournisseur XYZ Ltd",
            debitAmount: 850000,
            creditAmount: 0,
            balance: 850000,
            account: "5211",
            accountName: "Banque",
            thirdParty: "FOU001",
            thirdPartyName: "XYZ Ltd",
            documentRef: "PAI-2023-002",
            isReconciled: true,
            reconciledWith: ["3"],
            reconciledBy: "Admin User",
            reconciledAt: new Date(2023, 11, 1),
            reconciledComments: "Lettrage automatique - montant exact",
            category: "Banque",
            priority: "medium",
            agingDays: 29,
            currency: "XAF",
          },
          {
            id: "5",
            reference: "FAC-2023-003",
            date: new Date(2023, 9, 15),
            description: "Facture client DEF Corporation",
            debitAmount: 2500000,
            creditAmount: 0,
            balance: 2500000,
            account: "4111",
            accountName: "Clients - Factures à établir",
            thirdParty: "CLI002",
            thirdPartyName: "DEF Corporation",
            documentRef: "FAC-2023-003",
            isReconciled: false,
            category: "Clients",
            priority: "urgent",
            agingDays: 75,
            currency: "XAF",
          },
        ];

  const mockRules: ReconciliationRule[] =
    rules.length > 0
      ? rules
      : [
          {
            id: "1",
            name: "Lettrage clients automatique",
            description:
              "Lettrage automatique des factures et règlements clients",
            accountPattern: "411*",
            autoReconcile: true,
            toleranceAmount: 1000,
            tolerancePercentage: 0.1,
            matchingCriteria: {
              amount: true,
              reference: false,
              thirdParty: true,
              date: true,
              dateRange: 30,
            },
            isActive: true,
          },
          {
            id: "2",
            name: "Lettrage fournisseurs automatique",
            description:
              "Lettrage automatique des factures et paiements fournisseurs",
            accountPattern: "401*",
            autoReconcile: true,
            toleranceAmount: 500,
            tolerancePercentage: 0.05,
            matchingCriteria: {
              amount: true,
              reference: true,
              thirdParty: true,
              date: true,
              dateRange: 15,
            },
            isActive: true,
          },
        ];

  // Filter entries based on search and filters
  const filteredEntries = mockEntries.filter((entry) => {
    const matchesSearch =
      !searchTerm ||
      entry.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.thirdPartyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.accountName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAccount =
      selectedAccount === "all" || entry.account.startsWith(selectedAccount);

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "reconciled" && entry.isReconciled) ||
      (filters.status === "unreconciled" && !entry.isReconciled);

    const matchesPriority =
      filters.priority === "all" || entry.priority === filters.priority;

    const matchesCategory =
      filters.category === "all" || entry.category === filters.category;

    const matchesAging =
      filters.agingPeriod === "all" ||
      (filters.agingPeriod === "current" && entry.agingDays <= 30) ||
      (filters.agingPeriod === "30-60" &&
        entry.agingDays > 30 &&
        entry.agingDays <= 60) ||
      (filters.agingPeriod === "60-90" &&
        entry.agingDays > 60 &&
        entry.agingDays <= 90) ||
      (filters.agingPeriod === "over90" && entry.agingDays > 90);

    const matchesAmountRange =
      (!filters.amountRange.min ||
        Math.abs(entry.balance) >= parseFloat(filters.amountRange.min)) &&
      (!filters.amountRange.max ||
        Math.abs(entry.balance) <= parseFloat(filters.amountRange.max));

    return (
      matchesSearch &&
      matchesAccount &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory &&
      matchesAging &&
      matchesAmountRange
    );
  });

  // Calculate statistics
  const stats: ReconciliationStats = {
    totalEntries: mockEntries.length,
    reconciledEntries: mockEntries.filter((e) => e.isReconciled).length,
    unreconciledEntries: mockEntries.filter((e) => !e.isReconciled).length,
    reconciledAmount: mockEntries
      .filter((e) => e.isReconciled)
      .reduce((sum, e) => sum + Math.abs(e.balance), 0),
    unreconciledAmount: mockEntries
      .filter((e) => !e.isReconciled)
      .reduce((sum, e) => sum + Math.abs(e.balance), 0),
    avgReconciliationTime: 2.5, // days
    entriesByAge: {
      current: mockEntries.filter((e) => e.agingDays <= 30).length,
      days30: mockEntries.filter((e) => e.agingDays > 30 && e.agingDays <= 60)
        .length,
      days60: mockEntries.filter((e) => e.agingDays > 60 && e.agingDays <= 90)
        .length,
      days90: mockEntries.filter((e) => e.agingDays > 90).length,
      over90: mockEntries.filter((e) => e.agingDays > 90).length,
    },
    entriesByPriority: {
      urgent: mockEntries.filter((e) => e.priority === "urgent").length,
      high: mockEntries.filter((e) => e.priority === "high").length,
      medium: mockEntries.filter((e) => e.priority === "medium").length,
      low: mockEntries.filter((e) => e.priority === "low").length,
    },
  };

  const handleReconcile = () => {
    if (selectedEntries.length === 0) return;
    onReconcile?.(selectedEntries, comments);
    setSelectedEntries([]);
    setReconcileDialogOpen(false);
    setComments("");
  };

  const handleUnreconcile = () => {
    if (selectedEntries.length === 0) return;
    onUnreconcile?.(selectedEntries, comments);
    setSelectedEntries([]);
    setUnreconcileDialogOpen(false);
    setComments("");
  };

  const toggleEntrySelection = (entryId: string) => {
    setSelectedEntries((prev) =>
      prev.includes(entryId)
        ? prev.filter((id) => id !== entryId)
        : [...prev, entryId],
    );
  };

  const selectAllEntries = () => {
    const selectableEntries = filteredEntries
      .filter((entry) => !entry.isReconciled)
      .map((entry) => entry.id);
    setSelectedEntries(selectableEntries);
  };

  const clearSelection = () => {
    setSelectedEntries([]);
  };

  const resetFilters = () => {
    setFilters({
      status: "all",
      priority: "all",
      category: "all",
      agingPeriod: "all",
      amountRange: { min: "", max: "" },
    });
    setSearchTerm("");
    setSelectedAccount("all");
  };

  const getStatusBadge = (entry: ReconciliationEntry) => {
    if (entry.isReconciled) {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-300">
          <Link className="w-3 h-3 mr-1" />
          Lettré
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-red-100 text-red-800 border-red-300">
          <Unlink className="w-3 h-3 mr-1" />
          Non lettré
        </Badge>
      );
    }
  };

  const getPriorityBadge = (priority: ReconciliationEntry["priority"]) => {
    switch (priority) {
      case "urgent":
        return (
          <Badge className="bg-red-600 text-white animate-pulse">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Urgent
          </Badge>
        );
      case "high":
        return (
          <Badge variant="destructive">
            <TrendingUp className="w-3 h-3 mr-1" />
            Haute
          </Badge>
        );
      case "medium":
        return <Badge className="bg-yellow-500 text-white">Moyenne</Badge>;
      case "low":
        return <Badge variant="secondary">Basse</Badge>;
    }
  };

  const getAgingBadge = (agingDays: number) => {
    if (agingDays <= 30) {
      return <Badge className="bg-green-100 text-green-800">Courant</Badge>;
    } else if (agingDays <= 60) {
      return <Badge className="bg-yellow-100 text-yellow-800">30-60j</Badge>;
    } else if (agingDays <= 90) {
      return <Badge className="bg-orange-100 text-orange-800">60-90j</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800">&gt;90j</Badge>;
    }
  };

  const formatAmount = (amount: number, currency: string = "XAF") => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const findReconciliationSuggestions = (entry: ReconciliationEntry) => {
    return mockEntries.filter(
      (e) =>
        e.id !== entry.id &&
        !e.isReconciled &&
        e.thirdParty === entry.thirdParty &&
        Math.abs(e.balance + entry.balance) <= 1000 && // tolerance
        Math.abs(e.date.getTime() - entry.date.getTime()) <=
          30 * 24 * 60 * 60 * 1000, // 30 days
    );
  };

  const uniqueAccounts = Array.from(
    new Set(mockEntries.map((entry) => entry.account)),
  ).map((account) => {
    const entry = mockEntries.find((e) => e.account === account);
    return { code: account, name: entry?.accountName || account };
  });

  const uniqueCategories = Array.from(
    new Set(mockEntries.map((entry) => entry.category)),
  );

  return (
    <div className="space-y-6 bg-white p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Link className="h-8 w-8 text-blue-600" />
            Lettrage des Comptes
          </h1>
          <p className="text-gray-600 mt-2">
            Rapprochement et lettrage des écritures comptables selon les normes
            OHADA
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExportReport?.(filters, "pdf")}
          >
            <Download className="h-4 w-4 mr-2" />
            Rapport PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExportReport?.(filters, "excel")}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.totalEntries}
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
                <p className="text-sm font-medium text-gray-600">Lettrés</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.reconciledEntries}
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
                <p className="text-sm font-medium text-gray-600">Non lettrés</p>
                <p className="text-2xl font-bold text-red-600">
                  {stats.unreconciledEntries}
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
                <p className="text-sm font-medium text-gray-600">
                  Montant lettré
                </p>
                <p className="text-lg font-bold text-green-600">
                  {formatAmount(stats.reconciledAmount)}
                </p>
              </div>
              <Calculator className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Montant à lettrer
                </p>
                <p className="text-lg font-bold text-red-600">
                  {formatAmount(stats.unreconciledAmount)}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-auto grid-cols-3">
          <TabsTrigger value="reconciliation">
            Lettrage ({stats.unreconciledEntries})
          </TabsTrigger>
          <TabsTrigger value="reconciled">
            Lettrés ({stats.reconciledEntries})
          </TabsTrigger>
          <TabsTrigger value="rules">Règles automatiques</TabsTrigger>
        </TabsList>

        {/* Reconciliation Tab */}
        <TabsContent value="reconciliation">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Link className="h-5 w-5" />
                  Écritures à lettrer
                  <Badge variant="secondary">{filteredEntries.length}</Badge>
                </CardTitle>
                <div className="flex gap-2">
                  {selectedEntries.length > 0 && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => setReconcileDialogOpen(true)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Link className="h-4 w-4 mr-2" />
                        Lettrer ({selectedEntries.length})
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={clearSelection}
                      >
                        Annuler sélection
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowSuggestions(!showSuggestions)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    {showSuggestions ? "Masquer" : "Suggestions"}
                  </Button>
                </div>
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

                {/* Account Filter */}
                <Select
                  value={selectedAccount}
                  onValueChange={setSelectedAccount}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Compte" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les comptes</SelectItem>
                    {uniqueAccounts.map((account) => (
                      <SelectItem key={account.code} value={account.code}>
                        {account.code} - {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Status Filter */}
                <Select
                  value={filters.status}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="reconciled">Lettrés</SelectItem>
                    <SelectItem value="unreconciled">Non lettrés</SelectItem>
                  </SelectContent>
                </Select>

                {/* Priority Filter */}
                <Select
                  value={filters.priority}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Priorité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les priorités</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">Haute</SelectItem>
                    <SelectItem value="medium">Moyenne</SelectItem>
                    <SelectItem value="low">Basse</SelectItem>
                  </SelectContent>
                </Select>

                {/* Aging Filter */}
                <Select
                  value={filters.agingPeriod}
                  onValueChange={(value) =>
                    setFilters((prev) => ({ ...prev, agingPeriod: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Ancienneté" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les périodes</SelectItem>
                    <SelectItem value="current">Courant (≤30j)</SelectItem>
                    <SelectItem value="30-60">30-60 jours</SelectItem>
                    <SelectItem value="60-90">60-90 jours</SelectItem>
                    <SelectItem value="over90">&gt;90 jours</SelectItem>
                  </SelectContent>
                </Select>

                {/* Reset Button */}
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réinitialiser
                </Button>
              </div>

              {/* Selection Controls */}
              {filteredEntries.filter((e) => !e.isReconciled).length > 0 && (
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        selectedEntries.length ===
                          filteredEntries.filter((e) => !e.isReconciled)
                            .length &&
                        filteredEntries.filter((e) => !e.isReconciled).length >
                          0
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

              {/* Entries Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Référence</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Compte</TableHead>
                      <TableHead>Tiers</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Ancienneté</TableHead>
                      <TableHead>Priorité</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEntries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <FileText className="h-12 w-12 text-gray-400" />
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
                      filteredEntries.map((entry) => {
                        const suggestions = showSuggestions
                          ? findReconciliationSuggestions(entry)
                          : [];
                        return (
                          <React.Fragment key={entry.id}>
                            <TableRow
                              className={`hover:bg-gray-50 ${
                                selectedEntries.includes(entry.id)
                                  ? "bg-blue-50"
                                  : ""
                              }`}
                            >
                              <TableCell>
                                {!entry.isReconciled && (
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
                                  <div className="text-xs text-gray-500">
                                    {format(entry.date, "dd/MM/yyyy")}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="max-w-[200px]">
                                <div className="truncate font-medium">
                                  {entry.description}
                                </div>
                                {entry.documentRef && (
                                  <div className="text-xs text-gray-500">
                                    Doc: {entry.documentRef}
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="text-sm">
                                  <div className="font-medium">
                                    {entry.account}
                                  </div>
                                  <div className="text-xs text-gray-500 truncate max-w-[120px]">
                                    {entry.accountName}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                {entry.thirdParty && (
                                  <div className="text-sm">
                                    <div className="font-medium">
                                      {entry.thirdParty}
                                    </div>
                                    <div className="text-xs text-gray-500 truncate max-w-[120px]">
                                      {entry.thirdPartyName}
                                    </div>
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="text-right">
                                  <div
                                    className={`font-semibold ${
                                      entry.balance > 0
                                        ? "text-green-600"
                                        : "text-red-600"
                                    }`}
                                  >
                                    {formatAmount(
                                      Math.abs(entry.balance),
                                      entry.currency,
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {entry.balance > 0 ? "Débit" : "Crédit"}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  {getAgingBadge(entry.agingDays)}
                                  <div className="text-xs text-gray-500">
                                    {entry.agingDays} jour(s)
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                {getPriorityBadge(entry.priority)}
                              </TableCell>
                              <TableCell>{getStatusBadge(entry)}</TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  {entry.isReconciled ? (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                      onClick={() => {
                                        setSelectedEntries([entry.id]);
                                        setUnreconcileDialogOpen(true);
                                      }}
                                      title="Délettrer"
                                    >
                                      <Unlink className="h-3 w-3" />
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8 text-green-600 border-green-300 hover:bg-green-50"
                                      onClick={() => {
                                        setSelectedEntries([entry.id]);
                                        setReconcileDialogOpen(true);
                                      }}
                                      title="Lettrer"
                                    >
                                      <Link className="h-3 w-3" />
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8"
                                    title="Voir détails"
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                            {/* Suggestions Row */}
                            {showSuggestions && suggestions.length > 0 && (
                              <TableRow className="bg-blue-50">
                                <TableCell colSpan={10}>
                                  <div className="text-sm">
                                    <div className="font-medium text-blue-800 mb-2">
                                      💡 Suggestions de lettrage:
                                    </div>
                                    <div className="space-y-1">
                                      {suggestions.map((suggestion) => (
                                        <div
                                          key={suggestion.id}
                                          className="flex items-center justify-between bg-white p-2 rounded border"
                                        >
                                          <div className="flex items-center gap-4">
                                            <code className="text-xs bg-gray-100 px-1 rounded">
                                              {suggestion.reference}
                                            </code>
                                            <span className="text-sm">
                                              {suggestion.description}
                                            </span>
                                            <span
                                              className={`text-sm font-medium ${
                                                suggestion.balance > 0
                                                  ? "text-green-600"
                                                  : "text-red-600"
                                              }`}
                                            >
                                              {formatAmount(
                                                Math.abs(suggestion.balance),
                                                suggestion.currency,
                                              )}
                                            </span>
                                          </div>
                                          <Button
                                            size="sm"
                                            onClick={() => {
                                              setSelectedEntries([
                                                entry.id,
                                                suggestion.id,
                                              ]);
                                              setReconcileDialogOpen(true);
                                            }}
                                            className="bg-blue-600 hover:bg-blue-700"
                                          >
                                            <Link className="h-3 w-3 mr-1" />
                                            Lettrer ensemble
                                          </Button>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </TableCell>
                              </TableRow>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reconciled Tab */}
        <TabsContent value="reconciled">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Écritures lettrées
                <Badge variant="secondary">
                  {mockEntries.filter((e) => e.isReconciled).length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Référence</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Compte</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Lettré avec</TableHead>
                      <TableHead>Lettré par</TableHead>
                      <TableHead>Date lettrage</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockEntries
                      .filter((e) => e.isReconciled)
                      .map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {entry.reference}
                            </code>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {entry.description}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">{entry.account}</div>
                              <div className="text-xs text-gray-500">
                                {entry.accountName}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div
                              className={`font-semibold text-right ${
                                entry.balance > 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {formatAmount(
                                Math.abs(entry.balance),
                                entry.currency,
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {entry.reconciledWith && (
                              <div className="space-y-1">
                                {entry.reconciledWith.map((id) => {
                                  const reconciledEntry = mockEntries.find(
                                    (e) => e.id === id,
                                  );
                                  return reconciledEntry ? (
                                    <code
                                      key={id}
                                      className="text-xs bg-blue-100 px-1 py-0.5 rounded block"
                                    >
                                      {reconciledEntry.reference}
                                    </code>
                                  ) : null;
                                })}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">
                                {entry.reconciledBy}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {entry.reconciledAt && (
                              <div className="text-sm">
                                {format(entry.reconciledAt, "dd/MM/yyyy")}
                                <div className="text-xs text-gray-500">
                                  {format(entry.reconciledAt, "HH:mm")}
                                </div>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => {
                                  setSelectedEntries([entry.id]);
                                  setUnreconcileDialogOpen(true);
                                }}
                                title="Délettrer"
                              >
                                <Unlink className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8"
                                title="Voir détails"
                              >
                                <Eye className="h-3 w-3" />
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

        {/* Rules Tab */}
        <TabsContent value="rules">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Règles de lettrage automatique
                  <Badge variant="secondary">{mockRules.length}</Badge>
                </CardTitle>
                <Button>
                  <Settings className="h-4 w-4 mr-2" />
                  Nouvelle règle
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRules.map((rule) => (
                  <Card key={rule.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{rule.name}</h4>
                            <Badge
                              className={
                                rule.isActive
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }
                            >
                              {rule.isActive ? "Actif" : "Inactif"}
                            </Badge>
                            {rule.autoReconcile && (
                              <Badge className="bg-blue-100 text-blue-800">
                                Auto
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {rule.description}
                          </p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <strong>Pattern de compte:</strong>{" "}
                              <code className="bg-gray-100 px-1 rounded">
                                {rule.accountPattern}
                              </code>
                            </div>
                            <div>
                              <strong>Tolérance:</strong>{" "}
                              {formatAmount(rule.toleranceAmount)} (±
                              {rule.tolerancePercentage}%)
                            </div>
                            <div>
                              <strong>Critères de correspondance:</strong>
                              <div className="flex gap-2 mt-1">
                                {rule.matchingCriteria.amount && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Montant
                                  </Badge>
                                )}
                                {rule.matchingCriteria.reference && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Référence
                                  </Badge>
                                )}
                                {rule.matchingCriteria.thirdParty && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Tiers
                                  </Badge>
                                )}
                                {rule.matchingCriteria.date && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    Date (±{rule.matchingCriteria.dateRange}j)
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => onAutoReconcile?.("all", rule.id)}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Exécuter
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

      {/* Reconcile Dialog */}
      <Dialog open={reconcileDialogOpen} onOpenChange={setReconcileDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link className="h-5 w-5 text-green-600" />
              Lettrage des écritures
            </DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de lettrer{" "}
              <strong>{selectedEntries.length}</strong> écriture(s).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="max-h-64 overflow-y-auto">
              {selectedEntries.map((entryId) => {
                const entry = mockEntries.find((e) => e.id === entryId);
                return entry ? (
                  <div
                    key={entryId}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded"
                  >
                    <div>
                      <code className="text-sm bg-white px-2 py-1 rounded">
                        {entry.reference}
                      </code>
                      <p className="text-sm text-gray-600 mt-1">
                        {entry.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-semibold ${
                          entry.balance > 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {formatAmount(Math.abs(entry.balance), entry.currency)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {entry.balance > 0 ? "Débit" : "Crédit"}
                      </div>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
            <div>
              <Label htmlFor="reconcileComments">
                Commentaires (optionnel)
              </Label>
              <Textarea
                id="reconcileComments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Commentaires sur le lettrage..."
                rows={3}
              />
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle className="h-4 w-4" />
                <span className="font-medium">Information de lettrage</span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Cette action lettrera les écritures sélectionnées ensemble et
                les marquera comme rapprochées.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReconcileDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={handleReconcile}
              className="bg-green-600 hover:bg-green-700"
            >
              Confirmer le lettrage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unreconcile Dialog */}
      <AlertDialog
        open={unreconcileDialogOpen}
        onOpenChange={setUnreconcileDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Unlink className="h-5 w-5 text-red-600" />
              Délettrage des écritures
            </AlertDialogTitle>
            <AlertDialogDescription>
              Attention: Cette action va délettrer les écritures sélectionnées.
              Elles redeviendront disponibles pour un nouveau lettrage.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="unreconcileComments">
                Raison du délettrage *
              </Label>
              <Textarea
                id="unreconcileComments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Expliquez la raison du délettrage..."
                rows={3}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnreconcile}
              disabled={!comments.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              Confirmer le délettrage
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AccountReconciliation;
