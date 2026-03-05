import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { FileText, Download, Calculator } from 'lucide-react';
import { getYear } from 'date-fns';
import { useJournals } from '@/lib/journals/context';
import { useAccounts } from '@/lib/accounts/context';
import { calculateBalanceSheet, calculateIncomeStatement, calculateTAFIRE } from '@/lib/accounting/reportCalculations';
import BalanceSheet from '@/components/financial-statements/BalanceSheet';
import IncomeStatement from '@/components/financial-statements/IncomeStatement';
import TAFIRE from '@/components/financial-statements/TAFIRE';
import { useAudit } from '@/lib/audit/context'; // For logging generation

const DsfDeclaration = () => {
  const { entries } = useJournals();
  const { accounts } = useAccounts();
  const { logAction } = useAudit();

  const currentYear = String(getYear(new Date()));
  const [selectedPeriod, setSelectedPeriod] = useState<string>(currentYear);

  const years = Array.from({ length: 5 }, (_, i) => String(getYear(new Date()) - i)); // Last 5 years

  // Calculate all statements for the selected period
  const { balanceSheetData, incomeStatementData, taFireData } = useMemo(() => {
    const bs = calculateBalanceSheet(entries, accounts, selectedPeriod);
    const is = calculateIncomeStatement(entries, accounts, selectedPeriod);
    const tf = calculateTAFIRE(entries, accounts, selectedPeriod);
    return { balanceSheetData: bs, incomeStatementData: is, taFireData: tf };
  }, [entries, accounts, selectedPeriod]);

  const handleGenerateDSF = () => {
    // This function will effectively trigger the re-calculation of useMemo
    logAction({
      actionType: 'GENERATE_DSF',
      entityType: 'DSF_DECLARATION',
      entityId: `DSF-${selectedPeriod}`,
      description: `Génération de la déclaration DSF pour l'exercice ${selectedPeriod}.`,
      details: { period: selectedPeriod, balanceSheetSummary: balanceSheetData.totalAssets, incomeStatementNetResult: incomeStatementData.netResult },
    });
    // In a real scenario, this might trigger a server-side generation
    console.log(`Generating DSF for period: ${selectedPeriod}`);
    console.log('Balance Sheet:', balanceSheetData);
    console.log('Income Statement:', incomeStatementData);
    console.log('TAFIRE:', taFireData);
    // You would then typically render these results or prepare for export
  };

  const handleExportDSF = (formatType: "pdf" | "excel") => {
    logAction({
      actionType: 'EXPORT_DSF',
      entityType: 'DSF_DECLARATION',
      entityId: `DSF-${selectedPeriod}`,
      description: `Exportation de la déclaration DSF pour l'exercice ${selectedPeriod} au format ${formatType}.`,
      details: { period: selectedPeriod, format: formatType },
    });
    // Placeholder for actual export logic, which would combine all generated data
    alert(`Exporting DSF for ${selectedPeriod} to ${formatType}. (Not fully implemented yet)`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Calculator className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Déclaration Statistique et Fiscale (DSF)</h1>
          <p className="text-muted-foreground">
            Préparez et exportez votre déclaration DSF annuelle (SYSCOHADA).
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sélection de l'Exercice</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <Label htmlFor="year-select">Année d'Exercice</Label>
              <Select
                value={selectedPeriod}
                onValueChange={setSelectedPeriod}
              >
                <SelectTrigger id="year-select">
                  <SelectValue placeholder="Sélectionner une année" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 flex gap-2 justify-end">
                <Button onClick={handleGenerateDSF}>
                    <Calculator className="w-4 h-4 mr-2" />
                    Générer la DSF
                </Button>
                <Button variant="outline" onClick={() => handleExportDSF("pdf")}>
                    <Download className="w-4 h-4 mr-2" />
                    Exporter PDF
                </Button>
                <Button variant="outline" onClick={() => handleExportDSF("excel")}>
                    <Download className="w-4 h-4 mr-2" />
                    Exporter Excel
                </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Placeholder Sections for DSF Components */}
      <Card>
        <CardHeader>
          <CardTitle>1. Informations Générales</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Section pour les informations administratives de l'entreprise.
            (À implémenter)
          </p>
        </CardContent>
      </Card>

      <BalanceSheet period={selectedPeriod} />
      <IncomeStatement period={selectedPeriod} />
      <TAFIRE period={selectedPeriod} />

      <Card>
        <CardHeader>
          <CardTitle>2. Notes Annexes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Détails supplémentaires et explications des états financiers.
            (À implémenter)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>3. Tableaux Fiscaux</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Tableaux spécifiques pour les calculs fiscaux (TVA, IS, etc.).
            (À implémenter)
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DsfDeclaration;
