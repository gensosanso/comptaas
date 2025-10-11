import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";

interface TAFIREProps {
  period: string;
}

interface CashFlowItem {
  label: string;
  amount: number;
  category: "operating" | "investing" | "financing";
}

const TAFIRE = ({ period = "2023" }: TAFIREProps) => {
  // Mock data for TAFIRE (Tableau Financier des Ressources et Emplois)
  const cashFlowItems: CashFlowItem[] = [
    // ACTIVITÉS OPÉRATIONNELLES
    {
      label: "Résultat net de l'exercice",
      amount: 250000,
      category: "operating",
    },
    {
      label: "Dotations aux amortissements",
      amount: 300000,
      category: "operating",
    },
    { label: "Dotations aux provisions", amount: 50000, category: "operating" },
    { label: "Plus-values de cession", amount: -20000, category: "operating" },
    { label: "Variation des stocks", amount: -100000, category: "operating" },
    {
      label: "Variation des créances clients",
      amount: -50000,
      category: "operating",
    },
    {
      label: "Variation des dettes fournisseurs",
      amount: 50000,
      category: "operating",
    },
    {
      label: "Variation des autres créances et dettes",
      amount: 20000,
      category: "operating",
    },

    // ACTIVITÉS D'INVESTISSEMENT
    {
      label: "Acquisitions d'immobilisations",
      amount: -200000,
      category: "investing",
    },
    {
      label: "Cessions d'immobilisations",
      amount: 50000,
      category: "investing",
    },
    {
      label: "Acquisitions de titres de participation",
      amount: -50000,
      category: "investing",
    },
    {
      label: "Cessions de titres de participation",
      amount: 0,
      category: "investing",
    },

    // ACTIVITÉS DE FINANCEMENT
    { label: "Augmentation de capital", amount: 0, category: "financing" },
    { label: "Nouveaux emprunts", amount: 300000, category: "financing" },
    {
      label: "Remboursements d'emprunts",
      amount: -500000,
      category: "financing",
    },
    { label: "Dividendes versés", amount: -100000, category: "financing" },
  ];

  const operatingCashFlow = cashFlowItems
    .filter((item) => item.category === "operating")
    .reduce((sum, item) => sum + item.amount, 0);

  const investingCashFlow = cashFlowItems
    .filter((item) => item.category === "investing")
    .reduce((sum, item) => sum + item.amount, 0);

  const financingCashFlow = cashFlowItems
    .filter((item) => item.category === "financing")
    .reduce((sum, item) => sum + item.amount, 0);

  const netCashFlow = operatingCashFlow + investingCashFlow + financingCashFlow;
  const openingCash = 320000; // Cash at beginning of period
  const closingCash = openingCash + netCashFlow;

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("TAFIRE - TABLEAU FINANCIER DES RESSOURCES ET EMPLOIS", 20, 20);
    doc.setFontSize(12);
    doc.text(`Exercice ${period}`, 20, 30);

    let yPosition = 50;

    // Operating activities
    doc.setFontSize(14);
    doc.text(
      "FLUX DE TRÉSORERIE LIÉS AUX ACTIVITÉS OPÉRATIONNELLES",
      20,
      yPosition,
    );
    yPosition += 10;

    cashFlowItems
      .filter((item) => item.category === "operating")
      .forEach((item) => {
        doc.setFontSize(10);
        doc.text(item.label, 20, yPosition);
        doc.text(item.amount.toLocaleString(), 150, yPosition);
        yPosition += 8;
      });

    doc.save(`tafire-${period}.pdf`);
  };

  const exportToExcel = () => {
    const wsData = [
      ["TAFIRE - Exercice " + period],
      [],
      ["FLUX DE TRÉSORERIE LIÉS AUX ACTIVITÉS OPÉRATIONNELLES"],
      ...cashFlowItems
        .filter((item) => item.category === "operating")
        .map((item) => [item.label, item.amount]),
      ["Flux net de trésorerie généré par l'activité", operatingCashFlow],
      [],
      ["FLUX DE TRÉSORERIE LIÉS AUX ACTIVITÉS D'INVESTISSEMENT"],
      ...cashFlowItems
        .filter((item) => item.category === "investing")
        .map((item) => [item.label, item.amount]),
      ["Flux net de trésorerie lié aux investissements", investingCashFlow],
      [],
      ["FLUX DE TRÉSORERIE LIÉS AUX ACTIVITÉS DE FINANCEMENT"],
      ...cashFlowItems
        .filter((item) => item.category === "financing")
        .map((item) => [item.label, item.amount]),
      ["Flux net de trésorerie lié au financement", financingCashFlow],
      [],
      ["VARIATION NETTE DE TRÉSORERIE", netCashFlow],
      ["Trésorerie d'ouverture", openingCash],
      ["Trésorerie de clôture", closingCash],
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TAFIRE");
    XLSX.writeFile(wb, `tafire-${period}.xlsx`);
  };

  return (
    <div className="bg-white">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          TAFIRE - Tableau Financier des Ressources et Emplois
        </h2>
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

      <div className="space-y-6">
        {/* Activités Opérationnelles */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Flux de Trésorerie liés aux Activités Opérationnelles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {cashFlowItems
                .filter((item) => item.category === "operating")
                .map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.label}</span>
                    <span
                      className={`font-medium ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {item.amount.toLocaleString()} FCFA
                    </span>
                  </div>
                ))}
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>Flux net de trésorerie généré par l'activité</span>
                  <span
                    className={
                      operatingCashFlow >= 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {operatingCashFlow.toLocaleString()} FCFA
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activités d'Investissement */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Flux de Trésorerie liés aux Activités d'Investissement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {cashFlowItems
                .filter((item) => item.category === "investing")
                .map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.label}</span>
                    <span
                      className={`font-medium ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {item.amount.toLocaleString()} FCFA
                    </span>
                  </div>
                ))}
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>Flux net de trésorerie lié aux investissements</span>
                  <span
                    className={
                      investingCashFlow >= 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {investingCashFlow.toLocaleString()} FCFA
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activités de Financement */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Flux de Trésorerie liés aux Activités de Financement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {cashFlowItems
                .filter((item) => item.category === "financing")
                .map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.label}</span>
                    <span
                      className={`font-medium ${item.amount >= 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {item.amount.toLocaleString()} FCFA
                    </span>
                  </div>
                ))}
              <div className="border-t pt-2">
                <div className="flex justify-between font-bold">
                  <span>Flux net de trésorerie lié au financement</span>
                  <span
                    className={
                      financingCashFlow >= 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {financingCashFlow.toLocaleString()} FCFA
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Synthèse */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Synthèse des Flux de Trésorerie
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-600">
                  Variation Nette
                </h4>
                <p
                  className={`text-lg font-bold ${netCashFlow >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {netCashFlow.toLocaleString()} FCFA
                </p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-600">
                  Trésorerie d'Ouverture
                </h4>
                <p className="text-lg font-bold text-gray-700">
                  {openingCash.toLocaleString()} FCFA
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-600">
                  Trésorerie de Clôture
                </h4>
                <p className="text-lg font-bold text-green-600">
                  {closingCash.toLocaleString()} FCFA
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TAFIRE;
