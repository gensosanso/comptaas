import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  DollarSignIcon,
  BarChart3Icon,
  LineChartIcon,
  PieChartIcon,
  AlertTriangle,
  CheckCircle,
  Target,
  Calculator,
  Activity,
  Percent,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface FinancialMetric {
  title: string;
  value: string;
  change: number;
  trend: "up" | "down" | "neutral";
  icon: React.ReactNode;
}

interface FinancialRatio {
  name: string;
  value: number;
  target: number;
  status: "good" | "warning" | "danger";
  category: "liquidity" | "solvency" | "profitability" | "activity";
  description: string;
  formula: string;
}

interface TrendData {
  period: string;
  revenue: number;
  expenses: number;
  profit: number;
  cashFlow: number;
  currentRatio: number;
  debtRatio: number;
  roe: number;
}

interface KPI {
  name: string;
  value: string;
  change: number;
  trend: "up" | "down" | "neutral";
  target: string;
  status: "good" | "warning" | "danger";
  icon: React.ReactNode;
  category: string;
}

interface FinancialOverviewProps {
  metrics?: FinancialMetric[];
  ratios?: FinancialRatio[];
  trendData?: TrendData[];
  kpis?: KPI[];
  period?: "month" | "quarter" | "year";
}

const FinancialOverview: React.FC<FinancialOverviewProps> = ({
  metrics = defaultMetrics,
  ratios = defaultRatios,
  trendData = defaultTrendData,
  kpis = defaultKPIs,
  period = "month",
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedRatioCategory, setSelectedRatioCategory] =
    useState<string>("all");
  const filteredRatios =
    selectedRatioCategory === "all"
      ? ratios
      : ratios.filter((ratio) => ratio.category === selectedRatioCategory);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  return (
    <div className="w-full bg-background p-6 rounded-lg">
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            Tableau de Bord Analytique Avancé
          </h2>
          <Tabs defaultValue={period} className="w-[400px]">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="month">Mois</TabsTrigger>
              <TabsTrigger value="quarter">Trimestre</TabsTrigger>
              <TabsTrigger value="year">Année</TabsTrigger>
            </TabsList>
            <TabsContent value="month">
              <div className="text-sm text-muted-foreground mt-2">
                Données du mois en cours
              </div>
            </TabsContent>
            <TabsContent value="quarter">
              <div className="text-sm text-muted-foreground mt-2">
                Données du trimestre en cours
              </div>
            </TabsContent>
            <TabsContent value="year">
              <div className="text-sm text-muted-foreground mt-2">
                Données de l'exercice fiscal en cours
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="ratios">Ratios OHADA</TabsTrigger>
            <TabsTrigger value="trends">Tendances</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* KPIs Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.slice(0, 4).map((kpi, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {kpi.name}
                    </CardTitle>
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                      {kpi.icon}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpi.value}</div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center space-x-2">
                        {kpi.trend === "up" ? (
                          <ArrowUpIcon className="h-4 w-4 text-green-500" />
                        ) : kpi.trend === "down" ? (
                          <ArrowDownIcon className="h-4 w-4 text-red-500" />
                        ) : (
                          <div className="h-4 w-4" />
                        )}
                        <p
                          className={`text-sm ${kpi.trend === "up" ? "text-green-500" : kpi.trend === "down" ? "text-red-500" : ""}`}
                        >
                          {kpi.change > 0 ? "+" : ""}
                          {kpi.change}%
                        </p>
                      </div>
                      <Badge
                        variant={
                          kpi.status === "good"
                            ? "default"
                            : kpi.status === "warning"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {kpi.status === "good"
                          ? "Bon"
                          : kpi.status === "warning"
                            ? "Attention"
                            : "Critique"}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Objectif: {kpi.target}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Performance Overview Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Financière - Vue d'ensemble</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip
                        formatter={(value, name) => [
                          new Intl.NumberFormat("fr-FR").format(Number(value)) +
                            " XAF",
                          name,
                        ]}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="revenue"
                        stackId="1"
                        stroke="#8884d8"
                        fill="#8884d8"
                        name="Chiffre d'affaires"
                      />
                      <Area
                        type="monotone"
                        dataKey="expenses"
                        stackId="1"
                        stroke="#82ca9d"
                        fill="#82ca9d"
                        name="Charges"
                      />
                      <Area
                        type="monotone"
                        dataKey="profit"
                        stackId="1"
                        stroke="#ffc658"
                        fill="#ffc658"
                        name="Bénéfice"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ratios" className="space-y-6">
            {/* Ratio Category Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={
                  selectedRatioCategory === "all" ? "default" : "outline"
                }
                size="sm"
                onClick={() => setSelectedRatioCategory("all")}
              >
                Tous les ratios
              </Button>
              <Button
                variant={
                  selectedRatioCategory === "liquidity" ? "default" : "outline"
                }
                size="sm"
                onClick={() => setSelectedRatioCategory("liquidity")}
              >
                Liquidité
              </Button>
              <Button
                variant={
                  selectedRatioCategory === "solvency" ? "default" : "outline"
                }
                size="sm"
                onClick={() => setSelectedRatioCategory("solvency")}
              >
                Solvabilité
              </Button>
              <Button
                variant={
                  selectedRatioCategory === "profitability"
                    ? "default"
                    : "outline"
                }
                size="sm"
                onClick={() => setSelectedRatioCategory("profitability")}
              >
                Rentabilité
              </Button>
              <Button
                variant={
                  selectedRatioCategory === "activity" ? "default" : "outline"
                }
                size="sm"
                onClick={() => setSelectedRatioCategory("activity")}
              >
                Activité
              </Button>
            </div>

            {/* Ratios Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRatios.map((ratio, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        {ratio.name}
                      </CardTitle>
                      <Badge
                        variant={
                          ratio.status === "good"
                            ? "default"
                            : ratio.status === "warning"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {ratio.status === "good"
                          ? "Bon"
                          : ratio.status === "warning"
                            ? "Attention"
                            : "Critique"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold">
                          {ratio.value.toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          Cible: {ratio.target.toFixed(2)}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${ratio.status === "good" ? "bg-green-500" : ratio.status === "warning" ? "bg-yellow-500" : "bg-red-500"}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, (ratio.value / ratio.target) * 100))}%`,
                          }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p className="mb-1">{ratio.description}</p>
                        <p className="font-mono bg-muted p-1 rounded text-xs">
                          {ratio.formula}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            {/* Trend Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Évolution des Revenus et Charges</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) =>
                            new Intl.NumberFormat("fr-FR").format(
                              Number(value),
                            ) + " XAF"
                          }
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#8884d8"
                          strokeWidth={2}
                          name="Revenus"
                        />
                        <Line
                          type="monotone"
                          dataKey="expenses"
                          stroke="#82ca9d"
                          strokeWidth={2}
                          name="Charges"
                        />
                        <Line
                          type="monotone"
                          dataKey="profit"
                          stroke="#ffc658"
                          strokeWidth={2}
                          name="Bénéfice"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Évolution des Ratios Clés</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => Number(value).toFixed(2)}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="currentRatio"
                          stroke="#8884d8"
                          strokeWidth={2}
                          name="Ratio de liquidité"
                        />
                        <Line
                          type="monotone"
                          dataKey="debtRatio"
                          stroke="#82ca9d"
                          strokeWidth={2}
                          name="Ratio d'endettement"
                        />
                        <Line
                          type="monotone"
                          dataKey="roe"
                          stroke="#ffc658"
                          strokeWidth={2}
                          name="ROE (%)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cash Flow Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Évolution de la Trésorerie</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip
                        formatter={(value) =>
                          new Intl.NumberFormat("fr-FR").format(Number(value)) +
                          " XAF"
                        }
                      />
                      <Legend />
                      <Bar
                        dataKey="cashFlow"
                        fill="#8884d8"
                        name="Flux de trésorerie"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kpis" className="space-y-6">
            {/* All KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kpis.map((kpi, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {kpi.name}
                    </CardTitle>
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                      {kpi.icon}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-2xl font-bold">{kpi.value}</div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {kpi.trend === "up" ? (
                            <ArrowUpIcon className="h-4 w-4 text-green-500" />
                          ) : kpi.trend === "down" ? (
                            <ArrowDownIcon className="h-4 w-4 text-red-500" />
                          ) : (
                            <div className="h-4 w-4" />
                          )}
                          <p
                            className={`text-sm ${kpi.trend === "up" ? "text-green-500" : kpi.trend === "down" ? "text-red-500" : ""}`}
                          >
                            {kpi.change > 0 ? "+" : ""}
                            {kpi.change}%
                          </p>
                        </div>
                        <Badge
                          variant={
                            kpi.status === "good"
                              ? "default"
                              : kpi.status === "warning"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {kpi.status === "good"
                            ? "Bon"
                            : kpi.status === "warning"
                              ? "Attention"
                              : "Critique"}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p>Catégorie: {kpi.category}</p>
                        <p>Objectif: {kpi.target}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* KPI Distribution Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Répartition des KPIs par Statut</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: "Bon",
                            value: kpis.filter((k) => k.status === "good")
                              .length,
                            fill: "#22c55e",
                          },
                          {
                            name: "Attention",
                            value: kpis.filter((k) => k.status === "warning")
                              .length,
                            fill: "#eab308",
                          },
                          {
                            name: "Critique",
                            value: kpis.filter((k) => k.status === "danger")
                              .length,
                            fill: "#ef4444",
                          },
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }: { name: string; percent: number }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {[
                          {
                            name: "Bon",
                            value: kpis.filter((k) => k.status === "good")
                              .length,
                            fill: "#22c55e",
                          },
                          {
                            name: "Attention",
                            value: kpis.filter((k) => k.status === "warning")
                              .length,
                            fill: "#eab308",
                          },
                          {
                            name: "Critique",
                            value: kpis.filter((k) => k.status === "danger")
                              .length,
                            fill: "#ef4444",
                          },
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Financial Health Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Synthèse de la Santé Financière OHADA</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <TrendingUpIcon className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium">Santé Financière Globale</h3>
                  <p className="text-sm text-muted-foreground">
                    Votre entreprise présente des indicateurs financiers
                    positifs selon les normes OHADA.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="flex items-start space-x-2">
                  <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                    <TrendingUpIcon className="h-3 w-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">Liquidité</h4>
                    <p className="text-xs text-muted-foreground">
                      Ratio de liquidité au-dessus du seuil OHADA recommandé.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="h-5 w-5 rounded-full bg-yellow-100 flex items-center justify-center mt-0.5">
                    <TrendingDownIcon className="h-3 w-3 text-yellow-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">Rentabilité</h4>
                    <p className="text-xs text-muted-foreground">
                      Marge bénéficiaire nette légèrement en dessous de la
                      moyenne sectorielle.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                    <TrendingUpIcon className="h-3 w-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">Solvabilité</h4>
                    <p className="text-xs text-muted-foreground">
                      Ratio d'endettement dans la fourchette acceptable.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                    <TrendingUpIcon className="h-3 w-3 text-green-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium">Fonds de Roulement</h4>
                    <p className="text-xs text-muted-foreground">
                      Suffisant pour couvrir les besoins opérationnels.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Default data for demonstration
const defaultMetrics: FinancialMetric[] = [
  {
    title: "Revenue",
    value: "15,245,000 XAF",
    change: 12.5,
    trend: "up",
    icon: <DollarSignIcon className="h-4 w-4" />,
  },
  {
    title: "Expenses",
    value: "8,732,500 XAF",
    change: 4.2,
    trend: "up",
    icon: <BarChart3Icon className="h-4 w-4" />,
  },
  {
    title: "Profit",
    value: "6,512,500 XAF",
    change: 18.3,
    trend: "up",
    icon: <LineChartIcon className="h-4 w-4" />,
  },
  {
    title: "Cash Balance",
    value: "4,875,200 XAF",
    change: -2.4,
    trend: "down",
    icon: <PieChartIcon className="h-4 w-4" />,
  },
];

// Default trend data for demonstration
const defaultTrendData: TrendData[] = [
  {
    period: "Jan 2023",
    revenue: 12000000,
    expenses: 8500000,
    profit: 3500000,
    cashFlow: 2800000,
    currentRatio: 1.6,
    debtRatio: 0.45,
    roe: 12.5,
  },
  {
    period: "Fév 2023",
    revenue: 13500000,
    expenses: 9200000,
    profit: 4300000,
    cashFlow: 3100000,
    currentRatio: 1.7,
    debtRatio: 0.42,
    roe: 14.2,
  },
  {
    period: "Mar 2023",
    revenue: 15200000,
    expenses: 10100000,
    profit: 5100000,
    cashFlow: 3800000,
    currentRatio: 1.8,
    debtRatio: 0.38,
    roe: 16.1,
  },
  {
    period: "Avr 2023",
    revenue: 14800000,
    expenses: 9800000,
    profit: 5000000,
    cashFlow: 3600000,
    currentRatio: 1.9,
    debtRatio: 0.35,
    roe: 15.8,
  },
  {
    period: "Mai 2023",
    revenue: 16500000,
    expenses: 11200000,
    profit: 5300000,
    cashFlow: 4200000,
    currentRatio: 2.0,
    debtRatio: 0.33,
    roe: 17.2,
  },
  {
    period: "Jun 2023",
    revenue: 15245000,
    expenses: 8732500,
    profit: 6512500,
    cashFlow: 4875200,
    currentRatio: 1.8,
    debtRatio: 0.31,
    roe: 18.3,
  },
];

const defaultRatios: FinancialRatio[] = [
  // Ratios de Liquidité
  {
    name: "Ratio de Liquidité Générale",
    value: 1.8,
    target: 2.0,
    status: "warning",
    category: "liquidity",
    description:
      "Capacité à honorer les dettes à court terme avec l'actif circulant",
    formula: "Actif Circulant / Dettes à Court Terme",
  },
  {
    name: "Ratio de Liquidité Réduite",
    value: 1.2,
    target: 1.0,
    status: "good",
    category: "liquidity",
    description: "Capacité à honorer les dettes sans écouler les stocks",
    formula: "(Actif Circulant - Stocks) / Dettes à Court Terme",
  },
  {
    name: "Ratio de Liquidité Immédiate",
    value: 0.3,
    target: 0.2,
    status: "good",
    category: "liquidity",
    description: "Capacité à honorer immédiatement les dettes",
    formula: "Disponibilités / Dettes à Court Terme",
  },

  // Ratios de Solvabilité
  {
    name: "Ratio d'Endettement",
    value: 0.65,
    target: 1.0,
    status: "good",
    category: "solvency",
    description: "Niveau d'endettement par rapport aux capitaux propres",
    formula: "Total Dettes / Capitaux Propres",
  },
  {
    name: "Ratio d'Autonomie Financière",
    value: 0.45,
    target: 0.3,
    status: "good",
    category: "solvency",
    description: "Indépendance financière de l'entreprise",
    formula: "Capitaux Propres / Total Bilan",
  },
  {
    name: "Capacité de Remboursement",
    value: 3.2,
    target: 4.0,
    status: "warning",
    category: "solvency",
    description: "Nombre d'années nécessaires pour rembourser les dettes",
    formula: "Dettes Financières / Capacité d'Autofinancement",
  },

  // Ratios de Rentabilité
  {
    name: "Marge Bénéficiaire Nette",
    value: 8.2,
    target: 10.0,
    status: "warning",
    category: "profitability",
    description: "Pourcentage du chiffre d'affaires qui devient bénéfice net",
    formula: "Résultat Net / Chiffre d'Affaires × 100",
  },
  {
    name: "Rentabilité des Capitaux Propres (ROE)",
    value: 18.3,
    target: 15.0,
    status: "good",
    category: "profitability",
    description: "Rentabilité des fonds investis par les actionnaires",
    formula: "Résultat Net / Capitaux Propres × 100",
  },
  {
    name: "Rentabilité de l'Actif (ROA)",
    value: 12.5,
    target: 10.0,
    status: "good",
    category: "profitability",
    description: "Efficacité de l'utilisation des actifs",
    formula: "Résultat Net / Total Actif × 100",
  },

  // Ratios d'Activité
  {
    name: "Rotation des Stocks",
    value: 6.2,
    target: 8.0,
    status: "warning",
    category: "activity",
    description: "Nombre de fois que les stocks sont renouvelés par an",
    formula: "Coût des Ventes / Stock Moyen",
  },
  {
    name: "Délai de Recouvrement Clients",
    value: 45,
    target: 30,
    status: "danger",
    category: "activity",
    description: "Nombre de jours pour encaisser les créances clients",
    formula: "(Créances Clients / CA TTC) × 365",
  },
  {
    name: "Délai de Paiement Fournisseurs",
    value: 60,
    target: 45,
    status: "warning",
    category: "activity",
    description: "Nombre de jours de crédit accordé par les fournisseurs",
    formula: "(Dettes Fournisseurs / Achats TTC) × 365",
  },
];

const defaultKPIs: KPI[] = [
  {
    name: "Chiffre d'Affaires",
    value: "15,245,000 XAF",
    change: 12.5,
    trend: "up",
    target: "15,000,000 XAF",
    status: "good",
    icon: <DollarSignIcon className="h-4 w-4" />,
    category: "Performance Commerciale",
  },
  {
    name: "Marge Brute",
    value: "42.8%",
    change: 2.1,
    trend: "up",
    target: "40%",
    status: "good",
    icon: <Percent className="h-4 w-4" />,
    category: "Rentabilité",
  },
  {
    name: "Trésorerie Nette",
    value: "4,875,200 XAF",
    change: -2.4,
    trend: "down",
    target: "5,000,000 XAF",
    status: "warning",
    icon: <PieChartIcon className="h-4 w-4" />,
    category: "Liquidité",
  },
  {
    name: "EBITDA",
    value: "7,200,000 XAF",
    change: 15.2,
    trend: "up",
    target: "6,500,000 XAF",
    status: "good",
    icon: <BarChart3Icon className="h-4 w-4" />,
    category: "Performance Opérationnelle",
  },
  {
    name: "Fonds de Roulement",
    value: "2,150,000 XAF",
    change: 8.7,
    trend: "up",
    target: "2,000,000 XAF",
    status: "good",
    icon: <Activity className="h-4 w-4" />,
    category: "Structure Financière",
  },
  {
    name: "Croissance CA",
    value: "12.5%",
    change: 3.2,
    trend: "up",
    target: "10%",
    status: "good",
    icon: <TrendingUpIcon className="h-4 w-4" />,
    category: "Croissance",
  },
  {
    name: "Productivité",
    value: "850,000 XAF/employé",
    change: 6.8,
    trend: "up",
    target: "800,000 XAF/employé",
    status: "good",
    icon: <Target className="h-4 w-4" />,
    category: "Efficacité",
  },
  {
    name: "Ratio de Solvabilité",
    value: "68.5%",
    change: -1.2,
    trend: "down",
    target: "70%",
    status: "warning",
    icon: <Calculator className="h-4 w-4" />,
    category: "Solvabilité",
  },
];

export default FinancialOverview;
