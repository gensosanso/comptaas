import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, Download, Calendar } from "lucide-react";
import BalanceSheet from "./BalanceSheet";
import IncomeStatement from "./IncomeStatement";
import TAFIRE from "./TAFIRE";

const FinancialStatementsManager = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("2023");
  const [activeTab, setActiveTab] = useState("balance-sheet");

  const periods = [
    { value: "2023", label: "Exercice 2023" },
    { value: "2022", label: "Exercice 2022" },
    { value: "2021", label: "Exercice 2021" },
  ];

  const handleExportPDF = () => {
    // This will be handled by individual components
    console.log(`Exporting ${activeTab} as PDF for period ${selectedPeriod}`);
  };

  const handleExportExcel = () => {
    // This will be handled by individual components
    console.log(`Exporting ${activeTab} as Excel for period ${selectedPeriod}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                États Financiers
              </h1>
              <p className="text-gray-600 mt-1">
                Génération des états financiers selon les normes SYSCOHADA
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-[200px]">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {periods.map((period) => (
                    <SelectItem key={period.value} value={period.value}>
                      {period.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportPDF}>
                  <FileText className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
                <Button variant="outline" onClick={handleExportExcel}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Excel
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Statements Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>
              États Financiers -{" "}
              {periods.find((p) => p.value === selectedPeriod)?.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="balance-sheet">Bilan</TabsTrigger>
                <TabsTrigger value="income-statement">
                  Compte de Résultat
                </TabsTrigger>
                <TabsTrigger value="tafire">TAFIRE</TabsTrigger>
              </TabsList>

              <TabsContent value="balance-sheet" className="mt-6">
                <BalanceSheet period={selectedPeriod} />
              </TabsContent>

              <TabsContent value="income-statement" className="mt-6">
                <IncomeStatement period={selectedPeriod} />
              </TabsContent>

              <TabsContent value="tafire" className="mt-6">
                <TAFIRE period={selectedPeriod} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FinancialStatementsManager;
