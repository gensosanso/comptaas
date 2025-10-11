import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import {
  CalendarIcon,
  PlusIcon,
  TrashIcon,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// Enhanced automatic numbering system for journal entries
function generateReference(entryType: string = "JE"): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const sequence = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
  return `${entryType}-${year}${month}${day}-${hours}${minutes}${seconds}-${sequence}`;
}

// Currency management
interface Currency {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
}

const currencies: Currency[] = [
  { code: "XAF", name: "Franc CFA (BEAC)", symbol: "XAF", decimals: 0 },
  { code: "EUR", name: "Euro", symbol: "€", decimals: 2 },
  { code: "USD", name: "Dollar américain", symbol: "$", decimals: 2 },
  { code: "XOF", name: "Franc CFA (BCEAO)", symbol: "XOF", decimals: 0 },
];

// Format amount according to currency
function formatAmount(amount: number, currency: Currency): string {
  return amount.toLocaleString("fr-FR", {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
}

interface JournalEntryFormProps {
  onSubmit?: (data: JournalEntry) => void;
  initialData?: JournalEntry;
}

interface JournalEntryLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: number | null;
  credit: number | null;
}

interface JournalEntry {
  date: Date;
  reference: string;
  description: string;
  currency: string;
  lines: JournalEntryLine[];
  isValidated?: boolean;
  validationErrors?: string[];
}

// Mock OHADA accounts for demonstration
const ohadaAccounts = [
  { code: "101000", name: "Capital" },
  { code: "211000", name: "Terrains" },
  { code: "218000", name: "Autres immobilisations corporelles" },
  { code: "401000", name: "Fournisseurs" },
  { code: "411000", name: "Clients" },
  { code: "512000", name: "Banques" },
  { code: "570000", name: "Caisse" },
  { code: "601000", name: "Achats de marchandises" },
  { code: "607000", name: "Achats d'études et prestations" },
  { code: "701000", name: "Ventes de produits finis" },
];

const JournalEntryForm: React.FC<JournalEntryFormProps> = ({
  onSubmit,
  initialData = {
    date: new Date(),
    reference: generateReference(),
    description: "",
    currency: "XAF",
    lines: [
      { id: "1", accountCode: "", accountName: "", debit: null, credit: null },
      { id: "2", accountCode: "", accountName: "", debit: null, credit: null },
    ],
  },
}) => {
  const [entry, setEntry] = useState<JournalEntry>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValidating, setIsValidating] = useState(false);
  const [validationStatus, setValidationStatus] = useState<
    "valid" | "invalid" | "pending"
  >("pending");

  const selectedCurrency =
    currencies.find((c) => c.code === entry.currency) || currencies[0];

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setEntry({ ...entry, date });
    }
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>,
  ) => {
    setEntry({ ...entry, description: e.target.value });
    setValidationStatus("pending");
  };

  const handleCurrencyChange = (currencyCode: string) => {
    setEntry({ ...entry, currency: currencyCode });
    setValidationStatus("pending");
  };

  const regenerateReference = () => {
    setEntry({ ...entry, reference: generateReference() });
  };

  const handleAccountChange = (lineId: string, accountCode: string) => {
    if (accountCode === "select-account") {
      const updatedLines = entry.lines.map((line) => {
        if (line.id === lineId) {
          return {
            ...line,
            accountCode: "",
            accountName: "",
          };
        }
        return line;
      });
      setEntry({ ...entry, lines: updatedLines });
      return;
    }

    const account = ohadaAccounts.find((acc) => acc.code === accountCode);
    const updatedLines = entry.lines.map((line) => {
      if (line.id === lineId) {
        return {
          ...line,
          accountCode,
          accountName: account?.name || "",
        };
      }
      return line;
    });
    setEntry({ ...entry, lines: updatedLines });
  };

  const handleAmountChange = (
    lineId: string,
    type: "debit" | "credit",
    value: string,
  ) => {
    const amount = value === "" ? null : parseFloat(value);
    const updatedLines = entry.lines.map((line) => {
      if (line.id === lineId) {
        return {
          ...line,
          [type]: amount,
          // Clear the opposite field if this one has a value
          ...(amount !== null
            ? { [type === "debit" ? "credit" : "debit"]: null }
            : {}),
        };
      }
      return line;
    });
    setEntry({ ...entry, lines: updatedLines });
    setValidationStatus("pending");
  };

  const addLine = () => {
    const newId = (entry.lines.length + 1).toString();
    setEntry({
      ...entry,
      lines: [
        ...entry.lines,
        {
          id: newId,
          accountCode: "",
          accountName: "",
          debit: null,
          credit: null,
        },
      ],
    });
  };

  const removeLine = (lineId: string) => {
    if (entry.lines.length <= 2) {
      setErrors({
        ...errors,
        lines: "Une écriture doit avoir au moins deux lignes",
      });
      return;
    }
    setEntry({
      ...entry,
      lines: entry.lines.filter((line) => line.id !== lineId),
    });
  };

  // Enhanced validation with real-time feedback
  const validateEntry = (): boolean => {
    setIsValidating(true);
    const newErrors: Record<string, string> = {};
    const validationErrors: string[] = [];

    // Basic field validation
    if (!entry.description.trim()) {
      newErrors.description = "La description est obligatoire";
      validationErrors.push("Description manquante");
    }

    if (!entry.currency) {
      newErrors.currency = "La devise est obligatoire";
      validationErrors.push("Devise non sélectionnée");
    }

    // Minimum lines validation
    if (entry.lines.length < 2) {
      newErrors.lines = "Une écriture doit avoir au moins deux lignes";
      validationErrors.push("Nombre de lignes insuffisant");
    }

    // Account validation
    const hasEmptyAccounts = entry.lines.some((line) => !line.accountCode);
    if (hasEmptyAccounts) {
      newErrors.accounts = "Tous les comptes doivent être sélectionnés";
      validationErrors.push("Comptes manquants");
    }

    // Amount validation
    const hasEmptyAmounts = entry.lines.some(
      (line) => line.debit === null && line.credit === null,
    );
    if (hasEmptyAmounts) {
      newErrors.amounts = "Chaque ligne doit avoir un montant débit ou crédit";
      validationErrors.push("Montants manquants");
    }

    // Check for negative amounts
    const hasNegativeAmounts = entry.lines.some(
      (line) =>
        (line.debit !== null && line.debit < 0) ||
        (line.credit !== null && line.credit < 0),
    );
    if (hasNegativeAmounts) {
      newErrors.negativeAmounts = "Les montants ne peuvent pas être négatifs";
      validationErrors.push("Montants négatifs détectés");
    }

    // Balance validation (critical)
    const totalDebit = entry.lines.reduce(
      (sum, line) => sum + (line.debit || 0),
      0,
    );
    const totalCredit = entry.lines.reduce(
      (sum, line) => sum + (line.credit || 0),
      0,
    );

    const difference = Math.abs(totalDebit - totalCredit);
    const tolerance = selectedCurrency.decimals === 0 ? 1 : 0.01; // Tolerance for rounding

    if (difference > tolerance) {
      newErrors.balance = `Déséquilibre détecté: ${formatAmount(difference, selectedCurrency)} ${selectedCurrency.symbol}`;
      validationErrors.push("Écriture non équilibrée");
    }

    // Check for duplicate accounts (warning)
    const accountCodes = entry.lines
      .map((line) => line.accountCode)
      .filter(Boolean);
    const duplicateAccounts = accountCodes.filter(
      (code, index) => accountCodes.indexOf(code) !== index,
    );
    if (duplicateAccounts.length > 0) {
      newErrors.duplicates = "Attention: Comptes en double détectés";
      validationErrors.push("Comptes dupliqués");
    }

    setErrors(newErrors);
    setEntry((prev) => ({ ...prev, validationErrors }));

    const isValid = Object.keys(newErrors).length === 0;
    setValidationStatus(isValid ? "valid" : "invalid");
    setIsValidating(false);

    return isValid;
  };

  // Real-time validation effect
  useEffect(() => {
    const timer = setTimeout(() => {
      validateEntry();
    }, 500); // Debounce validation

    return () => clearTimeout(timer);
  }, [entry.lines, entry.description, entry.currency]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateEntry()) {
      onSubmit?.(entry);
      // Reset form or show success message
      setEntry({
        date: new Date(),
        reference: generateReference(),
        description: "",
        currency: "XAF",
        lines: [
          {
            id: "1",
            accountCode: "",
            accountName: "",
            debit: null,
            credit: null,
          },
          {
            id: "2",
            accountCode: "",
            accountName: "",
            debit: null,
            credit: null,
          },
        ],
      });
      setErrors({});
      setValidationStatus("pending");
    }
  };

  // Calculate totals
  const totalDebit = entry.lines.reduce(
    (sum, line) => sum + (line.debit || 0),
    0,
  );
  const totalCredit = entry.lines.reduce(
    (sum, line) => sum + (line.credit || 0),
    0,
  );
  const isBalanced = totalDebit === totalCredit;

  return (
    <Card className="w-full bg-white dark:bg-gray-800">
      <CardHeader>
        <CardTitle className="text-xl font-bold">
          Saisie d'Écriture Comptable
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date Picker */}
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    id="date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {entry.date
                      ? format(entry.date, "dd/MM/yyyy")
                      : "Sélectionner une date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={entry.date}
                    onSelect={handleDateChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Reference Number */}
            <div className="space-y-2">
              <Label htmlFor="reference">Référence</Label>
              <div className="flex gap-2">
                <Input
                  id="reference"
                  value={entry.reference}
                  readOnly
                  className="bg-gray-50 dark:bg-gray-700 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={regenerateReference}
                  title="Générer une nouvelle référence"
                >
                  <PlusIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Currency Selection */}
          <div className="space-y-2">
            <Label htmlFor="currency">Devise</Label>
            <Select value={entry.currency} onValueChange={handleCurrencyChange}>
              <SelectTrigger
                className={cn(errors.currency && "border-red-500")}
              >
                <SelectValue placeholder="Sélectionner une devise" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name} ({currency.symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.currency && (
              <p className="text-sm text-red-500">{errors.currency}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={entry.description}
              onChange={handleDescriptionChange}
              placeholder="Description de l'écriture comptable"
              className={cn(errors.description && "border-red-500")}
            />
            {errors.description && (
              <p className="text-sm text-red-500">{errors.description}</p>
            )}
          </div>

          {/* Validation Status */}
          <div className="flex items-center gap-2 p-3 rounded-lg border">
            {validationStatus === "valid" && (
              <>
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm text-green-700 dark:text-green-400 font-medium">
                  Écriture valide et équilibrée
                </span>
              </>
            )}
            {validationStatus === "invalid" && (
              <>
                <AlertCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-red-700 dark:text-red-400 font-medium">
                  {entry.validationErrors?.length || 0} erreur(s) détectée(s)
                </span>
              </>
            )}
            {validationStatus === "pending" && (
              <>
                <AlertCircle className="h-5 w-5 text-yellow-500" />
                <span className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                  {isValidating
                    ? "Validation en cours..."
                    : "En attente de validation"}
                </span>
              </>
            )}
          </div>

          {/* Journal Entry Lines */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Lignes d'écriture</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addLine}
              >
                <PlusIcon className="h-4 w-4 mr-2" /> Ajouter une ligne
              </Button>
            </div>

            {/* Error Messages */}
            <div className="space-y-1">
              {errors.accounts && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.accounts}
                </p>
              )}
              {errors.amounts && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.amounts}
                </p>
              )}
              {errors.negativeAmounts && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.negativeAmounts}
                </p>
              )}
              {errors.balance && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.balance}
                </p>
              )}
              {errors.duplicates && (
                <p className="text-sm text-yellow-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.duplicates}
                </p>
              )}
              {errors.lines && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" /> {errors.lines}
                </p>
              )}
            </div>

            <div className="grid grid-cols-12 gap-2 font-medium text-sm py-2 border-b">
              <div className="col-span-5">Compte</div>
              <div className="col-span-3 text-right">Débit</div>
              <div className="col-span-3 text-right">Crédit</div>
              <div className="col-span-1"></div>
            </div>

            {entry.lines.map((line) => (
              <div
                key={line.id}
                className="grid grid-cols-12 gap-2 items-center"
              >
                <div className="col-span-5">
                  <Select
                    value={line.accountCode}
                    onValueChange={(value) =>
                      handleAccountChange(line.id, value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Sélectionner un compte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="select-account">
                        Sélectionner un compte
                      </SelectItem>
                      {ohadaAccounts.map((account) => (
                        <SelectItem key={account.code} value={account.code}>
                          {account.code} - {account.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    placeholder={selectedCurrency.decimals === 0 ? "0" : "0.00"}
                    step={selectedCurrency.decimals === 0 ? "1" : "0.01"}
                    min="0"
                    value={line.debit === null ? "" : line.debit}
                    onChange={(e) =>
                      handleAmountChange(line.id, "debit", e.target.value)
                    }
                    className="text-right"
                  />
                </div>
                <div className="col-span-3">
                  <Input
                    type="number"
                    placeholder={selectedCurrency.decimals === 0 ? "0" : "0.00"}
                    step={selectedCurrency.decimals === 0 ? "1" : "0.01"}
                    min="0"
                    value={line.credit === null ? "" : line.credit}
                    onChange={(e) =>
                      handleAmountChange(line.id, "credit", e.target.value)
                    }
                    className="text-right"
                  />
                </div>
                <div className="col-span-1 flex justify-center">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLine(line.id)}
                  >
                    <TrashIcon className="h-4 w-4 text-gray-500 hover:text-red-500" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Totals */}
            <div className="grid grid-cols-12 gap-2 pt-4 border-t font-medium">
              <div className="col-span-5 text-right">Totaux:</div>
              <div className="col-span-3 text-right">
                <div
                  className={cn(
                    "p-2 rounded font-medium",
                    !isBalanced && totalDebit > 0
                      ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                      : isBalanced && totalDebit > 0
                        ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                        : "bg-gray-50 dark:bg-gray-700",
                  )}
                >
                  {formatAmount(totalDebit, selectedCurrency)}{" "}
                  {selectedCurrency.symbol}
                </div>
              </div>
              <div className="col-span-3 text-right">
                <div
                  className={cn(
                    "p-2 rounded font-medium",
                    !isBalanced && totalCredit > 0
                      ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                      : isBalanced && totalCredit > 0
                        ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                        : "bg-gray-50 dark:bg-gray-700",
                  )}
                >
                  {formatAmount(totalCredit, selectedCurrency)}{" "}
                  {selectedCurrency.symbol}
                </div>
              </div>
              <div className="col-span-1"></div>
            </div>

            {/* Enhanced Balance indicator */}
            <div className="text-right">
              <div
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium",
                  isBalanced
                    ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
                    : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800",
                )}
              >
                {isBalanced ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Écriture équilibrée
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    Déséquilibre:{" "}
                    {formatAmount(
                      Math.abs(totalDebit - totalCredit),
                      selectedCurrency,
                    )}{" "}
                    {selectedCurrency.symbol}
                  </>
                )}
              </div>
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex gap-2">
          <Button variant="outline" type="button">
            Annuler
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => validateEntry()}
            disabled={isValidating}
          >
            {isValidating ? "Validation..." : "Valider"}
          </Button>
        </div>
        <Button
          type="submit"
          onClick={handleSubmit}
          disabled={validationStatus !== "valid" || isValidating}
          className={cn(
            validationStatus === "valid"
              ? "bg-green-600 hover:bg-green-700"
              : "",
          )}
        >
          {validationStatus === "valid" ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Enregistrer l'écriture
            </>
          ) : (
            "Corriger les erreurs"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default JournalEntryForm;
