import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
import { useJournals } from '@/lib/journals/context';
import { useAccounts } from '@/lib/accounts/context';
import { calculateBalanceSheet, ReportItem } from '@/lib/accounting/reportCalculations';

interface BalanceSheetProps {
  period: string;
}

const BalanceSheet = ({ period = "2023" }: BalanceSheetProps) => {
  const { entries } = useJournals();
  const { accounts } = useAccounts();

  const { assets, liabilities, totalAssets, totalLiabilities } = useMemo(() => {
    // Pass current period (year as string)
    return calculateBalanceSheet(entries, accounts, period);
  }, [entries, accounts, period]);
  
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("BILAN SYSCOHADA", 20, 20);
    doc.setFontSize(12);
    doc.text(`Exercice ${period}`, 20, 30);

    let yPosition = 50;

    // Assets section
    doc.setFontSize(14);
    doc.text("ACTIF", 20, yPosition);
    yPosition += 10;

    // Split assets into Immobilisé and Circulant for display based on typical OHADA structure
    const actifImmobilise = assets.filter(item => item.code.startsWith('2'));
    const actifCirculant = assets.filter(item => item.code.startsWith('3') || item.code.startsWith('4') || item.code.startsWith('5'));

    actifImmobilise.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });
    yPosition += 5; // spacing
    doc.text("ACTIF CIRCULANT", 20, yPosition);
    yPosition += 10;
    actifCirculant.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });

    // Passif Section - Simplified for PDF export to avoid re-calculating position
    doc.addPage();
    yPosition = 20;
    doc.setFontSize(14);
    doc.text("PASSIF", 20, yPosition);
    yPosition += 10;

    // Split liabilities into Capitaux Propres and Dettes
    const capitauxPropres = liabilities.filter(item => item.code.startsWith('1')); // Simplified for example, actual OHADA classification is more nuanced
    const dettes = liabilities.filter(item => item.code.startsWith('4') || item.code.startsWith('5') || item.code.startsWith('16') || item.code.startsWith('17'));

    capitauxPropres.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });
    yPosition += 5; // spacing
    doc.text("DETTES", 20, yPosition);
    yPosition += 10;
    dettes.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });


    doc.save(`bilan-${period}.pdf`);
  };

  const exportToExcel = () => {
    // Reorganize data for Excel to reflect the display structure if needed, or keep simple
    const wsData = [
      ["BILAN SYSCOHADA - Exercice " + period],
      [],
      ["ACTIF", "Exercice N"], // Simplified to current year
      ...assets.map((item) => [
        item.code + " - " + item.label,
        item.currentYear,
      ]),
      ["TOTAL ACTIF", totalAssets],
      [],
      ["PASSIF", "Exercice N"], // Simplified to current year
      ...liabilities.map((item) => [
        item.code + " - " + item.label,
        item.currentYear,
      ]),
      ["TOTAL PASSIF", totalLiabilities],
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bilan");
    XLSX.writeFile(wb, `bilan-${period}.xlsx`);
  };

  return (
    <div className="bg-white">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Bilan SYSCOHADA</h2>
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
        {/* ACTIF */}
        <Card>
          <CardHeader>
            <CardTitle>ACTIF</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm text-gray-600 mb-2">
                  ACTIF IMMOBILISÉ
                </h4>
                <div className="space-y-1">
                  {assets.filter(item => item.code.startsWith('2')).map((item, index) => (
                    <div key={item.code} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.code} - {item.label}
                      </span>
                      <span className="font-medium">
                        {item.currentYear.toLocaleString()} FCFA
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-gray-600 mb-2">
                  ACTIF CIRCULANT
                </h4>
                <div className="space-y-1">
                  {assets.filter(item => !item.code.startsWith('2')).map((item, index) => (
                    <div key={item.code} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.code} - {item.label}
                      </span>
                      <span className="font-medium">
                        {item.currentYear.toLocaleString()} FCFA
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>TOTAL ACTIF</span>
                  <span>{totalAssets.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PASSIF */}
        <Card>
          <CardHeader>
            <CardTitle>PASSIF</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-sm text-gray-600 mb-2">
                  CAPITAUX PROPRES
                </h4>
                <div className="space-y-1">
                  {liabilities.filter(item => item.code.startsWith('1') && !item.code.startsWith('16') && !item.code.startsWith('17')).map((item, index) => (
                    <div key={item.code} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.code} - {item.label}
                      </span>
                      <span className="font-medium">
                        {item.currentYear.toLocaleString()} FCFA
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-gray-600 mb-2">
                  DETTES
                </h4>
                <div className="space-y-1">
                  {liabilities.filter(item => item.code.startsWith('4') || item.code.startsWith('5') || item.code.startsWith('16') || item.code.startsWith('17')).map((item, index) => (
                    <div key={item.code} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.code} - {item.label}
                      </span>
                      <span className="font-medium">
                        {item.currentYear.toLocaleString()} FCFA
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>TOTAL PASSIF</span>
                  <span>{totalLiabilities.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BalanceSheet;
