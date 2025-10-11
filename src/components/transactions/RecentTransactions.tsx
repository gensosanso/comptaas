import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EditIcon,
  Trash2Icon,
  CheckCircleIcon,
  FilterIcon,
  RefreshCwIcon,
  XCircleIcon,
  AlertTriangleIcon,
  FileTextIcon,
  SearchIcon,
  DownloadIcon,
  PrinterIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  id: string;
  date: Date;
  reference: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  status: "pending" | "validated" | "rejected" | "voided";
  journalType: "purchases" | "sales" | "bank" | "cash" | "general";
  currency: string;
  voidedBy?: string;
  voidedAt?: Date;
  voidReason?: string;
  correctedBy?: string;
  originalTransactionId?: string;
}

interface JournalView {
  id: string;
  name: string;
  type: Transaction["journalType"];
  description: string;
  accountCodes: string[];
  color: string;
}

interface RecentTransactionsProps {
  transactions?: Transaction[];
  onVoidTransaction?: (transactionId: string, reason: string) => void;
  onCorrectTransaction?: (transaction: Transaction) => void;
  onExportTransactions?: (
    transactions: Transaction[],
    format: "pdf" | "excel",
  ) => void;
}

const RecentTransactions = ({
  transactions = [],
  onVoidTransaction,
  onCorrectTransaction,
  onExportTransactions,
}: RecentTransactionsProps) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{
    from: Date | undefined;
    to: Date | undefined;
  }>({ from: undefined, to: undefined });
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [amountFilter, setAmountFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [journalFilter, setJournalFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedJournalView, setSelectedJournalView] = useState<string>("all");
  const [voidDialogOpen, setVoidDialogOpen] = useState(false);
  const [voidingTransaction, setVoidingTransaction] =
    useState<Transaction | null>(null);
  const [voidReason, setVoidReason] = useState<string>("");
  const [correctionDialogOpen, setCorrectionDialogOpen] = useState(false);
  const [correctingTransaction, setCorrectingTransaction] =
    useState<Transaction | null>(null);

  // Journal views configuration
  const journalViews: JournalView[] = [
    {
      id: "all",
      name: "Toutes les écritures",
      type: "general",
      description: "Toutes les écritures comptables",
      accountCodes: [],
      color: "bg-gray-100 text-gray-800",
    },
    {
      id: "purchases",
      name: "Journal des achats",
      type: "purchases",
      description: "Achats de biens et services",
      accountCodes: ["60", "401", "445"],
      color: "bg-red-100 text-red-800",
    },
    {
      id: "sales",
      name: "Journal des ventes",
      type: "sales",
      description: "Ventes de biens et services",
      accountCodes: ["70", "411", "443"],
      color: "bg-green-100 text-green-800",
    },
    {
      id: "bank",
      name: "Journal de banque",
      type: "bank",
      description: "Opérations bancaires",
      accountCodes: ["521", "522"],
      color: "bg-blue-100 text-blue-800",
    },
    {
      id: "cash",
      name: "Journal de caisse",
      type: "cash",
      description: "Opérations de caisse",
      accountCodes: ["57"],
      color: "bg-yellow-100 text-yellow-800",
    },
  ];

  // Mock data for demonstration with enhanced fields
  const mockTransactions: Transaction[] =
    transactions.length > 0
      ? transactions
      : [
          {
            id: "1",
            date: new Date(2023, 5, 15),
            reference: "ACH-20230615-001",
            description: "Achat de fournitures de bureau",
            debitAccount: "6241 - Fournitures de bureau",
            creditAccount: "5211 - Banque",
            amount: 150000,
            status: "validated",
            journalType: "purchases",
            currency: "XAF",
          },
          {
            id: "2",
            date: new Date(2023, 5, 16),
            reference: "BQ-20230616-001",
            description: "Paiement de loyer",
            debitAccount: "6261 - Loyers et charges locatives",
            creditAccount: "5211 - Banque",
            amount: 500000,
            status: "validated",
            journalType: "bank",
            currency: "XAF",
          },
          {
            id: "3",
            date: new Date(2023, 5, 17),
            reference: "VTE-20230617-001",
            description: "Vente de marchandises",
            debitAccount: "5211 - Banque",
            creditAccount: "7011 - Ventes de marchandises",
            amount: 750000,
            status: "pending",
            journalType: "sales",
            currency: "XAF",
          },
          {
            id: "4",
            date: new Date(2023, 5, 18),
            reference: "BQ-20230618-001",
            description: "Paiement de salaires",
            debitAccount: "6611 - Appointements salaires et commissions",
            creditAccount: "5211 - Banque",
            amount: 1200000,
            status: "pending",
            journalType: "bank",
            currency: "XAF",
          },
          {
            id: "5",
            date: new Date(2023, 5, 19),
            reference: "ACH-20230619-001",
            description: "Achat de matériel informatique",
            debitAccount: "2441 - Matériel informatique",
            creditAccount: "5211 - Banque",
            amount: 850000,
            status: "rejected",
            journalType: "purchases",
            currency: "XAF",
          },
          {
            id: "6",
            date: new Date(2023, 5, 20),
            reference: "CAI-20230620-001",
            description: "Encaissement espèces",
            debitAccount: "5711 - Caisse siège social",
            creditAccount: "7011 - Ventes de marchandises",
            amount: 75000,
            status: "voided",
            journalType: "cash",
            currency: "XAF",
            voidedBy: "Admin",
            voidedAt: new Date(2023, 5, 21),
            voidReason: "Erreur de saisie - montant incorrect",
          },
        ];

  // Filter transactions based on all criteria
  const filteredTransactions = mockTransactions.filter((transaction) => {
    const matchesDateRange =
      (!dateRange.from || transaction.date >= dateRange.from) &&
      (!dateRange.to || transaction.date <= dateRange.to);

    const matchesAccount =
      accountFilter === "all" ||
      transaction.debitAccount.includes(accountFilter) ||
      transaction.creditAccount.includes(accountFilter);

    const matchesAmount =
      !amountFilter || transaction.amount >= parseFloat(amountFilter);

    const matchesStatus =
      statusFilter === "all" || transaction.status === statusFilter;

    const matchesJournal =
      journalFilter === "all" || transaction.journalType === journalFilter;

    const matchesJournalView =
      selectedJournalView === "all" ||
      transaction.journalType === selectedJournalView;

    const matchesSearch =
      !searchTerm ||
      transaction.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.debitAccount
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.creditAccount
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    return (
      matchesDateRange &&
      matchesAccount &&
      matchesAmount &&
      matchesStatus &&
      matchesJournal &&
      matchesJournalView &&
      matchesSearch
    );
  });

  const toggleRowExpand = (id: string) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const handleVoidTransaction = (transaction: Transaction) => {
    setVoidingTransaction(transaction);
    setVoidDialogOpen(true);
  };

  const confirmVoidTransaction = () => {
    if (voidingTransaction && voidReason.trim()) {
      onVoidTransaction?.(voidingTransaction.id, voidReason);
      setVoidDialogOpen(false);
      setVoidingTransaction(null);
      setVoidReason("");
    }
  };

  const handleCorrectTransaction = (transaction: Transaction) => {
    setCorrectingTransaction(transaction);
    setCorrectionDialogOpen(true);
  };

  const confirmCorrectTransaction = () => {
    if (correctingTransaction) {
      onCorrectTransaction?.(correctingTransaction);
      setCorrectionDialogOpen(false);
      setCorrectingTransaction(null);
    }
  };

  const resetFilters = () => {
    setDateRange({ from: undefined, to: undefined });
    setAccountFilter("all");
    setAmountFilter("");
    setStatusFilter("all");
    setJournalFilter("all");
    setSearchTerm("");
    setSelectedJournalView("all");
  };

  const exportTransactions = (format: "pdf" | "excel") => {
    onExportTransactions?.(filteredTransactions, format);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XAF",
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "validated":
        return <Badge className="bg-green-500 text-white">Validé</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500 text-white">En attente</Badge>;
      case "rejected":
        return <Badge className="bg-red-500 text-white">Rejeté</Badge>;
      case "voided":
        return <Badge className="bg-gray-500 text-white">Annulé</Badge>;
      default:
        return <Badge>Inconnu</Badge>;
    }
  };

  const getJournalBadge = (journalType: Transaction["journalType"]) => {
    const journal = journalViews.find((j) => j.type === journalType);
    if (!journal) return null;
    return (
      <Badge className={journal.color}>
        {journal.name.replace("Journal des ", "").replace("Journal de ", "")}
      </Badge>
    );
  };

  const canVoidTransaction = (transaction: Transaction) => {
    return transaction.status === "validated" && !transaction.voidedAt;
  };

  const canCorrectTransaction = (transaction: Transaction) => {
    return transaction.status !== "voided";
  };

  return (
    <Card className="w-full bg-white">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <FileTextIcon className="h-6 w-6" />
              Gestion des Transactions
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {filteredTransactions.length} transaction(s) trouvée(s)
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportTransactions("pdf")}
            >
              <PrinterIcon className="h-4 w-4 mr-2" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportTransactions("excel")}
            >
              <DownloadIcon className="h-4 w-4 mr-2" />
              Excel
            </Button>
          </div>
        </div>

        {/* Journal Views Tabs */}
        <Tabs
          value={selectedJournalView}
          onValueChange={setSelectedJournalView}
          className="mt-4"
        >
          <TabsList className="grid w-full grid-cols-5">
            {journalViews.map((journal) => (
              <TabsTrigger
                key={journal.id}
                value={journal.id}
                className="text-xs"
              >
                {journal.name
                  .replace("Journal des ", "")
                  .replace("Journal de ", "")}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Advanced Filters */}
        <div className="mt-4 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Rechercher par référence, description ou compte..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap gap-2">
            {/* Date Range Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <span>
                        {format(dateRange.from, "dd/MM/yyyy")} -{" "}
                        {format(dateRange.to, "dd/MM/yyyy")}
                      </span>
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

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="validated">Validé</SelectItem>
                <SelectItem value="rejected">Rejeté</SelectItem>
                <SelectItem value="voided">Annulé</SelectItem>
              </SelectContent>
            </Select>

            {/* Account Filter */}
            <Select value={accountFilter} onValueChange={setAccountFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Compte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les comptes</SelectItem>
                <SelectItem value="521">521 - Banques</SelectItem>
                <SelectItem value="57">57 - Caisse</SelectItem>
                <SelectItem value="411">411 - Clients</SelectItem>
                <SelectItem value="401">401 - Fournisseurs</SelectItem>
                <SelectItem value="60">60 - Achats</SelectItem>
                <SelectItem value="70">70 - Ventes</SelectItem>
              </SelectContent>
            </Select>

            {/* Amount Filter */}
            <Input
              type="number"
              placeholder="Montant min."
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              className="w-[120px]"
            />

            {/* Reset Filters */}
            <Button variant="outline" onClick={resetFilters}>
              <RefreshCwIcon className="h-4 w-4 mr-2" />
              Réinitialiser
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Référence</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Journal</TableHead>
                <TableHead>Comptes</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <FileTextIcon className="h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">
                        Aucune transaction trouvée
                      </p>
                      <Button variant="outline" onClick={resetFilters}>
                        Réinitialiser les filtres
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions.map((transaction) => (
                  <React.Fragment key={transaction.id}>
                    <TableRow
                      className={`hover:bg-gray-50 ${transaction.status === "voided" ? "opacity-60" : ""}`}
                    >
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRowExpand(transaction.id)}
                          className="p-0 h-6 w-6"
                        >
                          {expandedRow === transaction.id ? (
                            <ChevronUpIcon className="h-4 w-4" />
                          ) : (
                            <ChevronDownIcon className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        {format(transaction.date, "dd/MM/yyyy")}
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {transaction.reference}
                        </code>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {transaction.description}
                      </TableCell>
                      <TableCell>
                        {getJournalBadge(transaction.journalType)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs">
                          <span className="text-red-600">
                            D: {transaction.debitAccount.split(" - ")[0]}
                          </span>
                          <span className="text-green-600">
                            C: {transaction.creditAccount.split(" - ")[0]}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatAmount(transaction.amount)}{" "}
                        {transaction.currency}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(transaction.status)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {canCorrectTransaction(transaction) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() =>
                                handleCorrectTransaction(transaction)
                              }
                              title="Corriger l'écriture"
                            >
                              <EditIcon className="h-4 w-4" />
                            </Button>
                          )}
                          {canVoidTransaction(transaction) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                              onClick={() => handleVoidTransaction(transaction)}
                              title="Annuler l'écriture"
                            >
                              <XCircleIcon className="h-4 w-4" />
                            </Button>
                          )}
                          {transaction.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                              title="Valider l'écriture"
                            >
                              <CheckCircleIcon className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                    {expandedRow === transaction.id && (
                      <TableRow>
                        <TableCell colSpan={9} className="bg-gray-50 p-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <h4 className="font-medium mb-2 flex items-center gap-2">
                                <FileTextIcon className="h-4 w-4" />
                                Détails de la transaction
                              </h4>
                              <dl className="grid grid-cols-2 gap-2 text-sm">
                                <dt className="font-medium">ID:</dt>
                                <dd>{transaction.id}</dd>
                                <dt className="font-medium">Date:</dt>
                                <dd>
                                  {format(transaction.date, "dd/MM/yyyy")}
                                </dd>
                                <dt className="font-medium">Référence:</dt>
                                <dd>{transaction.reference}</dd>
                                <dt className="font-medium">Journal:</dt>
                                <dd>
                                  {
                                    journalViews.find(
                                      (j) => j.type === transaction.journalType,
                                    )?.name
                                  }
                                </dd>
                                <dt className="font-medium">Devise:</dt>
                                <dd>{transaction.currency}</dd>
                              </dl>
                            </div>
                            <div>
                              <h4 className="font-medium mb-2">
                                Détails comptables
                              </h4>
                              <dl className="grid grid-cols-1 gap-2 text-sm">
                                <dt className="font-medium">Description:</dt>
                                <dd className="mb-2">
                                  {transaction.description}
                                </dd>
                                <dt className="font-medium">Compte débité:</dt>
                                <dd className="text-red-600">
                                  {transaction.debitAccount}
                                </dd>
                                <dt className="font-medium">Compte crédité:</dt>
                                <dd className="text-green-600">
                                  {transaction.creditAccount}
                                </dd>
                                <dt className="font-medium">Montant:</dt>
                                <dd className="font-semibold">
                                  {formatAmount(transaction.amount)}{" "}
                                  {transaction.currency}
                                </dd>
                              </dl>
                            </div>
                            {transaction.status === "voided" && (
                              <div>
                                <h4 className="font-medium mb-2 flex items-center gap-2 text-red-600">
                                  <AlertTriangleIcon className="h-4 w-4" />
                                  Informations d'annulation
                                </h4>
                                <dl className="grid grid-cols-1 gap-2 text-sm">
                                  <dt className="font-medium">Annulé par:</dt>
                                  <dd>{transaction.voidedBy}</dd>
                                  <dt className="font-medium">
                                    Date d'annulation:
                                  </dt>
                                  <dd>
                                    {transaction.voidedAt
                                      ? format(
                                          transaction.voidedAt,
                                          "dd/MM/yyyy HH:mm",
                                        )
                                      : "-"}
                                  </dd>
                                  <dt className="font-medium">Raison:</dt>
                                  <dd className="text-red-600">
                                    {transaction.voidReason}
                                  </dd>
                                </dl>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Void Transaction Dialog */}
        <AlertDialog open={voidDialogOpen} onOpenChange={setVoidDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangleIcon className="h-5 w-5 text-red-500" />
                Annuler l'écriture
              </AlertDialogTitle>
              <AlertDialogDescription>
                Vous êtes sur le point d'annuler l'écriture{" "}
                <strong>{voidingTransaction?.reference}</strong>. Cette action
                est irréversible et créera une écriture de contrepassation.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="my-4">
              <Label htmlFor="voidReason">Raison de l'annulation *</Label>
              <Textarea
                id="voidReason"
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                placeholder="Expliquez la raison de l'annulation..."
                className="mt-2"
                rows={3}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setVoidDialogOpen(false);
                  setVoidReason("");
                }}
              >
                Annuler
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmVoidTransaction}
                disabled={!voidReason.trim()}
                className="bg-red-600 hover:bg-red-700"
              >
                Confirmer l'annulation
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Correction Dialog */}
        <Dialog
          open={correctionDialogOpen}
          onOpenChange={setCorrectionDialogOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <EditIcon className="h-5 w-5" />
                Corriger l'écriture
              </DialogTitle>
              <DialogDescription>
                Correction de l'écriture{" "}
                <strong>{correctingTransaction?.reference}</strong>. Une
                nouvelle écriture sera créée avec les corrections.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-gray-600">
                Cette fonctionnalité ouvrira le formulaire de saisie d'écriture
                pré-rempli avec les données actuelles pour permettre la
                correction.
              </p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setCorrectionDialogOpen(false)}
              >
                Annuler
              </Button>
              <Button onClick={confirmCorrectTransaction}>
                Ouvrir le formulaire de correction
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default RecentTransactions;
