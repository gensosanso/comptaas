import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Label } from "@/components/ui/label";
import {
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Lock,
  Unlock,
  Clock,
  Download,
} from "lucide-react";
import { format, parseISO, isWithinInterval, startOfYear, endOfYear } from "date-fns";
import { useAudit } from '@/lib/audit/context';
import { useJournals } from '@/lib/journals/context';
import { FinancialSnapshotSummary } from '@/lib/audit/types';
import { useAccounts } from '@/lib/accounts/context'; // Assuming useAccounts provides chart of accounts

interface PeriodStatus {
  period: string;
  startDate: Date;
  endDate: Date;
  status: "open" | "closing" | "closed" | "locked";
  closedBy?: string;
  closedAt?: Date;
  lockReason?: string;
  snapshotId?: string; // Link to the financial snapshot
}

interface ClosingStep {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "error";
  required: boolean;
  estimatedTime: string;
  completedAt?: Date;
  errorMessage?: string;
}

interface PeriodEndClosingProps {
  periods?: PeriodStatus[];
  onClosePeriod?: (period: string, steps: string[]) => void;
  onLockPeriod?: (period: string, reason: string) => void;
  onUnlockPeriod?: (period: string) => void;
}

const PeriodEndClosing = ({
  periods = [],
  onClosePeriod,
  onLockPeriod,
  onUnlockPeriod,
}: PeriodEndClosingProps) => {
  const { logAction, createFinancialSnapshot } = useAudit();
  const { entries } = useJournals();
  const { accounts } = useAccounts(); // For more advanced summary later

  const [selectedPeriod, setSelectedPeriod] = useState<string>("");
  const [closingSteps, setClosingSteps] = useState<ClosingStep[]>([]);
  const [closingDialogOpen, setClosingDialogOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [lockReason, setLockReason] = useState("");
  const [lockDialogOpen, setLockDialogOpen] = useState(false);
  const [unlockDialogOpen, setUnlockDialogOpen] = useState(false);

  // Mock data for demonstration, now with an added snapshotId field
  const mockPeriods: PeriodStatus[] =
    periods.length > 0
      ? periods
      : [
          {
            period: "2023",
            startDate: new Date(2023, 0, 1),
            endDate: new Date(2023, 11, 31),
            status: "open",
          },
          {
            period: "2022",
            startDate: new Date(2022, 0, 1),
            endDate: new Date(2022, 11, 31),
            status: "closed",
            closedBy: "Pierre Administrateur",
            closedAt: new Date(2023, 0, 15),
            snapshotId: 'snap-2022-cloture', // Example snapshot ID
          },
          {
            period: "2021",
            startDate: new Date(2021, 0, 1),
            endDate: new Date(2021, 11, 31),
            status: "locked",
            closedBy: "Pierre Administrateur",
            closedAt: new Date(2022, 0, 20),
            lockReason: "Période verrouillée après audit externe",
            snapshotId: 'snap-2021-cloture', // Example snapshot ID
          },
        ];

  const defaultClosingSteps: ClosingStep[] = [
    {
      id: "validate_entries",
      name: "Validation des écritures",
      description: "Vérifier que toutes les écritures sont validées",
      status: "pending",
      required: true,
      estimatedTime: "5 min",
    },
    {
      id: "reconcile_accounts",
      name: "Lettrage des comptes",
      description: "Effectuer le lettrage de tous les comptes tiers",
      status: "pending",
      required: true,
      estimatedTime: "15 min",
    },
    {
      id: "inventory_valuation",
      name: "Valorisation des stocks",
      description: "Calculer et enregistrer la valorisation des stocks",
      status: "pending",
      required: true,
      estimatedTime: "10 min",
    },
    {
      id: "depreciation",
      name: "Calcul des amortissements",
      description: "Calculer et passer les écritures d'amortissement",
      status: "pending",
      required: true,
      estimatedTime: "8 min",
    },
    {
      id: "provisions",
      name: "Provisions et régularisations",
      description: "Enregistrer les provisions et écritures de régularisation",
      status: "pending",
      required: true,
      estimatedTime: "12 min",
    },
    {
      id: "financial_statements",
      name: "Génération des états financiers",
      description: "Générer le bilan, compte de résultat et TAFIRE",
      status: "pending",
      required: true,
      estimatedTime: "5 min",
    },
    {
      id: "backup",
      name: "Création du snapshot financier", // Renamed step
      description: "Créer un snapshot financier de l'état actuel de la période", // Updated description
      status: "pending",
      required: true,
      estimatedTime: "3 min",
    },
  ];

  const handleStartClosing = (period: string) => {
    setSelectedPeriod(period);
    setClosingSteps(defaultClosingSteps);
    setClosingDialogOpen(true);
  };

  const handleConfirmClosing = async () => {
    setIsClosing(true);
    const requiredSteps = closingSteps
      .filter((step) => step.required)
      .map((step) => step.id);

    // --- SNAPSHOT CREATION LOGIC ---
    const periodStartDate = startOfYear(parseISO(selectedPeriod)); // Assuming selectedPeriod is 'YYYY'
    const periodEndDate = endOfYear(parseISO(selectedPeriod));

    let totalDebits = 0;
    let totalCredits = 0;
    // Simplified Net Profit/Loss for demonstration (sum of all credit lines - sum of all debit lines for 'products' - 'charges')
    let netProfitLoss = 0;

    const relevantEntries = entries.filter(entry => {
      const entryDate = parseISO(entry.date);
      return isWithinInterval(entryDate, { start: periodStartDate, end: periodEndDate });
    });

    relevantEntries.forEach(entry => {
      entry.lignes.forEach(line => {
        totalDebits += line.debit;
        totalCredits += line.credit;

        // Simplified P&L calculation (Class 6 - Charges, Class 7 - Products)
        const code = line.compteCode || "";
        if (code.startsWith('6')) {
          netProfitLoss -= line.debit;
          netProfitLoss += line.credit;
        } else if (code.startsWith('7')) {
          netProfitLoss += line.credit;
          netProfitLoss -= line.debit;
        }
      });
    });

    const financialSummary: FinancialSnapshotSummary = {
      totalDebits,
      totalCredits,
      netProfitLoss,
      equity: 0, // Placeholder, requires full Balance Sheet logic
      assets: 0, // Placeholder
      liabilities: 0, // Placeholder
      // Add other relevant computed values as needed
    };

    const initialAuditLogId = logAction({
      actionType: 'PERIOD_CLOSING_INITIATED',
      entityType: 'PERIOD_CLOSING',
      entityId: selectedPeriod,
      description: `Processus de clôture initié pour l'exercice ${selectedPeriod}.`,
      details: { period: selectedPeriod, initialSummary: financialSummary },
    });

    const snapshotId = createFinancialSnapshot(
      `État financier avant clôture ${selectedPeriod}`,
      selectedPeriod, // Period for the snapshot
      financialSummary,
      initialAuditLogId
    );
    // --- END SNAPSHOT CREATION LOGIC ---

    // Simulate step execution
    for (let i = 0; i < closingSteps.length; i++) {
      const step = closingSteps[i];

      // Update step status to in_progress
      setClosingSteps((prev) =>
        prev.map((s) =>
          s.id === step.id ? { ...s, status: "in_progress" } : s,
        ),
      );

      // Simulate processing time
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update step status to completed
      setClosingSteps((prev) =>
        prev.map((s) =>
          s.id === step.id
            ? { ...s, status: "completed", completedAt: new Date() }
            : s,
        ),
      );
    }

    onClosePeriod?.(selectedPeriod, requiredSteps); // This would typically update the period status in state
    
    logAction({
        actionType: 'PERIOD_CLOSED',
        entityType: 'PERIOD_CLOSING',
        entityId: selectedPeriod,
        description: `Exercice ${selectedPeriod} clôturé avec succès.`,
        details: { period: selectedPeriod, snapshotId: snapshotId },
    });

    setIsClosing(false);
    setClosingDialogOpen(false);
  };

  const handleLockPeriod = (period: string) => {
    setSelectedPeriod(period);
    setLockReason("");
    setLockDialogOpen(true);
  };

  const handleConfirmLock = () => {
    logAction({
      actionType: 'LOCK_PERIOD',
      entityType: 'FISCAL_PERIOD',
      entityId: selectedPeriod,
      description: `Exercice ${selectedPeriod} verrouillé.`,
      details: { period: selectedPeriod, reason: lockReason },
    });
    onLockPeriod?.(selectedPeriod, lockReason);
    setLockDialogOpen(false);
  };

  const handleUnlockPeriod = (period: string) => {
    setSelectedPeriod(period);
    setUnlockDialogOpen(true);
  };

  const handleConfirmUnlock = () => {
    logAction({
      actionType: 'UNLOCK_PERIOD',
      entityType: 'FISCAL_PERIOD',
      entityId: selectedPeriod,
      description: `Exercice ${selectedPeriod} déverrouillé.`,
      details: { period: selectedPeriod },
    });
    onUnlockPeriod?.(selectedPeriod);
    setUnlockDialogOpen(false);
  };

  const getStatusBadge = (status: PeriodStatus["status"]) => {
    switch (status) {
      case "open":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-300">
            <Unlock className="w-3 h-3 mr-1" />
            Ouvert
          </Badge>
        );
      case "closing":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
            <Clock className="w-3 h-3 mr-1" />
            En cours de clôture
          </Badge>
        );
      case "closed":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Clôturé
          </Badge>
        );
      case "locked":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-300">
            <Lock className="w-3 h-3 mr-1" />
            Verrouillé
          </Badge>
        );
    }
  };

  const getStepStatusIcon = (status: ClosingStep["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-gray-400" />;
      case "in_progress":
        return (
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        );
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  return (
    <div className="space-y-6 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clôture d'exercice</h1>
          <p className="text-gray-600">
            Gestion des périodes comptables et processus de clôture
          </p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Exporter le rapport
        </Button>
      </div>

      {/* Periods Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mockPeriods.map((period) => (
          <Card key={period.period} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Exercice {period.period}
                </CardTitle>
                {getStatusBadge(period.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-600">
                <p>
                  Du {format(period.startDate, "dd/MM/yyyy")} au{" "}
                  {format(period.endDate, "dd/MM/yyyy")}
                </p>
                {period.closedBy && (
                  <p className="mt-2">
                    Clôturé par: <strong>{period.closedBy}</strong>
                    <br />
                    Le:{" "}
                    {period.closedAt && format(period.closedAt, "dd/MM/yyyy")}
                  </p>
                )}
                {period.lockReason && (
                  <p className="mt-2 text-red-600">
                    <AlertTriangle className="w-4 h-4 inline mr-1" />
                    {period.lockReason}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                {period.status === "open" && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleStartClosing(period.period)}
                      className="flex-1"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Clôturer
                    </Button>
                  </>
                )}
                {period.status === "closed" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleLockPeriod(period.period)}
                      className="flex-1"
                    >
                      <Lock className="w-4 h-4 mr-2" />
                      Verrouiller
                    </Button>
                  </>
                )}
                {period.status === "locked" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUnlockPeriod(period.period)}
                    className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
                  >
                    <Unlock className="w-4 h-4 mr-2" />
                    Déverrouiller
                  </Button>
                )}
                <Button size="sm" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Rapport
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Closing Process Dialog */}
      <Dialog open={closingDialogOpen} onOpenChange={setClosingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Clôture de l'exercice {selectedPeriod}</DialogTitle>
            <DialogDescription>
              Le processus de clôture va exécuter les étapes suivantes dans
              l'ordre. Cette opération peut prendre plusieurs minutes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {closingSteps.map((step, index) => (
              <div
                key={step.id}
                className="flex items-start gap-3 p-3 border rounded-lg"
              >
                <div className="flex-shrink-0 mt-1">
                  {getStepStatusIcon(step.status)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">
                      {index + 1}. {step.name}
                      {step.required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {step.estimatedTime}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {step.description}
                  </p>
                  {step.completedAt && (
                    <p className="text-xs text-green-600 mt-1">
                      Terminé à {format(step.completedAt, "HH:mm:ss")}
                    </p>
                  )}
                  {step.errorMessage && (
                    <p className="text-xs text-red-600 mt-1">
                      Erreur: {step.errorMessage}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setClosingDialogOpen(false)}
              disabled={isClosing}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmClosing}
              disabled={isClosing}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isClosing ? "Clôture en cours..." : "Démarrer la clôture"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lock Period Dialog */}
      <Dialog open={lockDialogOpen} onOpenChange={setLockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verrouiller l'exercice {selectedPeriod}</DialogTitle>
            <DialogDescription>
              Le verrouillage empêchera toute modification des données de cette
              période. Cette action nécessite des privilèges administrateur.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="lockReason">Raison du verrouillage *</Label>
              <Textarea
                id="lockReason"
                value={lockReason}
                onChange={(e) => setLockReason(e.target.value)}
                placeholder="Expliquez la raison du verrouillage..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLockDialogOpen(false)}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirmLock}
              disabled={!lockReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              Verrouiller
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unlock Period Dialog */}
      <AlertDialog open={unlockDialogOpen} onOpenChange={setUnlockDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Déverrouiller l'exercice {selectedPeriod}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Attention: Le déverrouillage permettra à nouveau les modifications
              sur cette période. Cette action nécessite des privilèges
              administrateur et sera enregistrée dans l'audit trail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmUnlock}
              className="bg-red-600 hover:bg-red-700"
            >
              Confirmer le déverrouillage
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PeriodEndClosing;
