import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";

interface BalanceSheetProps {
  period: string;
}

interface BalanceSheetItem {
  code: string;
  label: string;
  currentYear: number;
  previousYear: number;
  note?: string;
}

const BalanceSheet = ({ period = "2023" }: BalanceSheetProps) => {
  // Mock data for SYSCOHADA Balance Sheet
  const assets: BalanceSheetItem[] = [
    // ACTIF IMMOBILISE
    {
      code: "20",
      label: "Charges immobilisées",
      currentYear: 0,
      previousYear: 0,
    },
    {
      code: "21",
      label: "Immobilisations incorporelles",
      currentYear: 150000,
      previousYear: 120000,
    },
    {
      code: "22",
      label: "Terrains",
      currentYear: 500000,
      previousYear: 500000,
    },
    {
      code: "23",
      label: "Bâtiments, installations techniques",
      currentYear: 2500000,
      previousYear: 2600000,
    },
    {
      code: "24",
      label: "Matériel",
      currentYear: 800000,
      previousYear: 900000,
    },
    {
      code: "26",
      label: "Titres de participation",
      currentYear: 200000,
      previousYear: 150000,
    },
    {
      code: "27",
      label: "Autres immobilisations financières",
      currentYear: 100000,
      previousYear: 80000,
    },

    // ACTIF CIRCULANT
    {
      code: "31",
      label: "Matières premières",
      currentYear: 300000,
      previousYear: 250000,
    },
    {
      code: "37",
      label: "Marchandises",
      currentYear: 450000,
      previousYear: 400000,
    },
    { code: "41", label: "Clients", currentYear: 600000, previousYear: 550000 },
    {
      code: "42",
      label: "Fournisseurs débiteurs",
      currentYear: 50000,
      previousYear: 40000,
    },
    {
      code: "43",
      label: "Personnel débiteur",
      currentYear: 25000,
      previousYear: 20000,
    },
    {
      code: "44",
      label: "État et collectivités publiques",
      currentYear: 75000,
      previousYear: 60000,
    },
    {
      code: "46",
      label: "Débiteurs divers",
      currentYear: 80000,
      previousYear: 70000,
    },
    {
      code: "50",
      label: "Titres de placement",
      currentYear: 100000,
      previousYear: 120000,
    },
    { code: "52", label: "Banques", currentYear: 350000, previousYear: 300000 },
    {
      code: "53",
      label: "Établissements financiers",
      currentYear: 50000,
      previousYear: 40000,
    },
    { code: "57", label: "Caisse", currentYear: 25000, previousYear: 30000 },
  ];

  const liabilities: BalanceSheetItem[] = [
    // CAPITAUX PROPRES
    {
      code: "10",
      label: "Capital",
      currentYear: 1000000,
      previousYear: 1000000,
    },
    {
      code: "11",
      label: "Réserves",
      currentYear: 800000,
      previousYear: 600000,
    },
    {
      code: "12",
      label: "Report à nouveau",
      currentYear: 150000,
      previousYear: 100000,
    },
    {
      code: "13",
      label: "Résultat net",
      currentYear: 250000,
      previousYear: 200000,
    },

    // DETTES FINANCIERES
    {
      code: "16",
      label: "Emprunts et dettes financières",
      currentYear: 1200000,
      previousYear: 1400000,
    },
    {
      code: "17",
      label: "Dettes de crédit-bail",
      currentYear: 100000,
      previousYear: 120000,
    },

    // DETTES CIRCULANTES
    {
      code: "40",
      label: "Fournisseurs",
      currentYear: 400000,
      previousYear: 350000,
    },
    {
      code: "42",
      label: "Personnel créditeur",
      currentYear: 80000,
      previousYear: 70000,
    },
    {
      code: "43",
      label: "Organismes sociaux",
      currentYear: 60000,
      previousYear: 55000,
    },
    {
      code: "44",
      label: "État et collectivités publiques",
      currentYear: 120000,
      previousYear: 100000,
    },
    {
      code: "47",
      label: "Créditeurs divers",
      currentYear: 90000,
      previousYear: 80000,
    },
    {
      code: "48",
      label: "Provisions pour risques",
      currentYear: 150000,
      previousYear: 130000,
    },
  ];

  const totalAssets = assets.reduce((sum, item) => sum + item.currentYear, 0);
  const totalLiabilities = liabilities.reduce(
    (sum, item) => sum + item.currentYear,
    0,
  );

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

    assets.forEach((item) => {
      doc.setFontSize(10);
      doc.text(`${item.code} - ${item.label}`, 20, yPosition);
      doc.text(item.currentYear.toLocaleString(), 150, yPosition);
      yPosition += 8;
    });

    doc.save(`bilan-${period}.pdf`);
  };

  const exportToExcel = () => {
    const wsData = [
      ["BILAN SYSCOHADA - Exercice " + period],
      [],
      ["ACTIF", "Exercice N", "Exercice N-1"],
      ...assets.map((item) => [
        item.code + " - " + item.label,
        item.currentYear,
        item.previousYear,
      ]),
      [],
      ["PASSIF", "Exercice N", "Exercice N-1"],
      ...liabilities.map((item) => [
        item.code + " - " + item.label,
        item.currentYear,
        item.previousYear,
      ]),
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
                  {assets.slice(0, 7).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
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
                  {assets.slice(7).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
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
                  {liabilities.slice(0, 4).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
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
                  {liabilities.slice(4).map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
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
