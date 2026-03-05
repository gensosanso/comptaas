import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { useJournals } from '@/lib/journals/context';
import { useAccounts } from '@/lib/accounts/context';
import { calculateIncomeStatement, ReportItem } from '@/lib/accounting/reportCalculations';

interface IncomeStatementProps {
  period: string;
}

const IncomeStatement = ({ period = "2023" }: IncomeStatementProps) => {
  const { entries } = useJournals();
  const { accounts } = useAccounts();

  const { products: revenues, charges: expenses, totalProducts: totalRevenues, totalCharges: totalExpenses, netResult } = useMemo(() => {
    return calculateIncomeStatement(entries, accounts, period);
  }, [entries, accounts, period]);
  
  // Calculate intermediate results (still using simplified logic from mock, ideally this would come from the calculation function)
  const grossProfit = totalRevenues - (expenses.find(item => item.code.startsWith('60'))?.currentYear || 0); // Simplified: Sales - COGS
  const operatingResult = totalRevenues - (expenses.reduce((sum, item) => sum + item.currentYear, 0)); // Simplified for demonstration
  const financialResult = (revenues.find(item => item.code.startsWith('77'))?.currentYear || 0) - (expenses.find(item => item.code.startsWith('67'))?.currentYear || 0);
  const exceptionalResult = (revenues.find(item => item.code.startsWith('79'))?.currentYear || 0) - (expenses.find(item => item.code.startsWith('69'))?.currentYear || 0);


  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMPTE DE RÉSULTAT SYSCOHADA", 20, 20);
    doc.setFontSize(12);
    doc.text(`Exercice ${period}`, 20, 30);

    let yPosition = 50;

    // Revenues section
    doc.setFontSize(14);
    doc.text("PRODUITS", 20, yPosition);
    yPosition += 10;

    revenues.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });

    doc.save(`compte-resultat-${period}.pdf`);
  };

  const exportToExcel = () => {
    const wsData = [
      ["COMPTE DE RÉSULTAT SYSCOHADA - Exercice " + period],
      [],
      ["PRODUITS", "Montant (FCFA)"],
      ...revenues.map((item) => [item.code + " - " + item.currentYear]),
      ["TOTAL PRODUITS", totalRevenues],
      [],
      ["CHARGES", "Montant (FCFA)"],
      ...expenses.map((item) => [item.code + " - " + item.currentYear]),
      ["TOTAL CHARGES", totalExpenses],
      [],
      ["RÉSULTAT NET", netResult],
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Compte de Résultat");
    XLSX.writeFile(wb, `compte-resultat-${period}.xlsx`);
  };

  return (
    <div className="bg-white">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Compte de Résultat SYSCOHADA</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToPDF}>
            <FileText className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={exportToExcel}>
            <Download className="w-4 h-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PRODUITS */}
        <Card>
          <CardHeader>
            <CardTitle>PRODUITS</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {revenues.map((item) => (
                <div key={item.code} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.code} - {item.label}
                  </span>
                  <span className="font-medium">
                    {item.currentYear.toLocaleString()} FCFA
                  </span>
                </div>
              ))}
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>TOTAL PRODUITS</span>
                  <span>{totalRevenues.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CHARGES */}
        <Card>
          <CardHeader>
            <CardTitle>CHARGES</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {expenses.map((item) => (
                <div key={item.code} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.code} - {item.label}
                  </span>
                  <span className="font-medium">
                    {item.currentYear.toLocaleString()} FCFA
                  </span>
                </div>
              ))}
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>TOTAL CHARGES</span>
                  <span>{totalExpenses.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Résultats intermédiaires */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Résultats Intermédiaires</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-sm text-gray-600">
                Marge Brute
              </h4>
              <p className="text-lg font-bold text-blue-600">
                {grossProfit.toLocaleString()} FCFA
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-sm text-gray-600">
                Résultat d'Exploitation
              </h4>
              <p className="text-lg font-bold text-green-600">
                {operatingResult.toLocaleString()} FCFA
              </p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold text-sm text-gray-600">
                Résultat Financier
              </h4>
              <p
                className={`text-lg font-bold ${financialResult >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {financialResult.toLocaleString()} FCFA
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-sm text-gray-600">
                Résultat Net
              </h4>
              <p
                className={`text-lg font-bold ${netResult >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {netResult.toLocaleString()} FCFA
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IncomeStatement;
