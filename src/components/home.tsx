import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  FileText,
  BarChart3,
  Users,
  Settings,
  Calendar,
  Home as HomeIcon,
  BookOpen,
  Receipt,
  LogOut,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import FinancialOverview from "./dashboard/FinancialOverview";
import FinancialHealthWidget from "./dashboard/FinancialHealthWidget";
import AlertsWidget from "./dashboard/AlertsWidget";
import JournalEntryForm from "./transactions/JournalEntryForm";
import RecentTransactions from "./transactions/RecentTransactions";
import JournalsOverview from './dashboard/JournalsOverview';

const Home = () => {
  const location = useLocation();

  // All navigation items from DashboardLayout
  const navItems = [
    {
      icon: <HomeIcon size={20} />,
      label: "Tableau de bord",
      href: "/",
    },
    {
      icon: <BookOpen size={20} />,
      label: "Écritures comptables",
      href: "/journal-entries",
    },
    {
      icon: <Receipt size={20} />,
      label: "Journaux spécialisés",
      href: "/journals",
    },
    {
      icon: <FileText size={20} />,
      label: "Plan comptable",
      href: "/chart-of-accounts",
    },
    {
      icon: <BarChart3 size={20} />,
      label: "États financiers",
      href: "/financial-statements",
    },
    {
      icon: <Users size={20} />,
      label: "Clients/Fournisseurs",
      href: "/clients-vendors",
    },
    {
      icon: <BarChart3 size={20} />,
      label: "Analytics",
      href: "/analytics",
    },
    {
      icon: <BookOpen size={20} />,
      label: "Validation",
      href: "/validation",
    },
    {
      icon: <FileText size={20} />,
      label: "Clôture d'exercice",
      href: "/period-closing",
    },
    {
      icon: <FileText size={20} />,
      label: "Audit Trail",
      href: "/audit-trail",
    },
    {
      icon: <FileText size={20} />,
      label: "Lettrage",
      href: "/reconciliation",
    },
    {
      icon: <BarChart3 size={20} />,
      label: "Rapports",
      href: "/reports",
    },
    {
      icon: <Users size={20} />,
      label: "Collaboration",
      href: "/collaboration",
    },
    {
      icon: <Settings size={20} />,
      label: "Paramètres",
      href: "/settings",
    },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - Same as DashboardLayout */}
      <div className="hidden md:flex w-64 flex-col bg-card border-r border-border">
        <div className="p-4">
          <h1 className="text-xl font-bold text-primary">OHADA Compta</h1>
          <p className="text-sm text-muted-foreground">Système comptable</p>
        </div>
        <Separator />
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.href;
              return (
                <li key={index}>
                  <Link
                    to={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 mt-auto">
          <Button variant="outline" className="w-full justify-start" size="sm">
            <LogOut size={18} className="mr-2" />
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium">ACME Cameroun SARL</h2>
              <p className="text-sm text-muted-foreground">
                Exercice fiscal 2023
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Calendar className="mr-2 h-4 w-4" />
                Changer l'exercice
              </Button>
              <Button variant="outline" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Tableau de bord</h1>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nouvelle écriture
            </Button>
          </div>

          {/* Financial Overview */}
          <FinancialOverview />

          {/* Financial Health Widget */}
          <div className="mt-6">
            <FinancialHealthWidget />
          </div>

          {/* Alerts Widget */}
          <div className="mt-6">
            <AlertsWidget />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {/* Journal Entry Form */}
            <Card>
              <CardHeader>
                <CardTitle>Écriture comptable rapide</CardTitle>
                <CardDescription>Enregistrer une nouvelle transaction</CardDescription>
              </CardHeader>
              <CardContent>
                <JournalEntryForm />
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Transactions récentes</CardTitle>
                <CardDescription>Dernières écritures comptables</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentTransactions />
              </CardContent>
            </Card>
          </div>

          {/* Financial Reports */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Rapports financiers</CardTitle>
              <CardDescription>
                Consulter et exporter les états financiers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="balance">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="balance">Bilan</TabsTrigger>
                  <TabsTrigger value="income">Compte de résultat</TabsTrigger>
                  <TabsTrigger value="tafire">TAFIRE</TabsTrigger>
                </TabsList>
                <TabsContent value="balance" className="p-4">
                  <div className="text-center p-8 border rounded-md">
                    <h3 className="text-lg font-medium mb-2">Bilan comptable</h3>
                    <p className="text-muted-foreground mb-4">
                      Conforme SYSCOHADA
                    </p>
                    <Button variant="outline">Générer le rapport</Button>
                  </div>
                </TabsContent>
                <TabsContent value="income" className="p-4">
                  <div className="text-center p-8 border rounded-md">
                    <h3 className="text-lg font-medium mb-2">
                      Compte de résultat
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Conforme SYSCOHADA
                    </p>
                    <Button variant="outline">Générer le rapport</Button>
                  </div>
                </TabsContent>
                <TabsContent value="tafire" className="p-4">
                  <div className="text-center p-8 border rounded-md">
                    <h3 className="text-lg font-medium mb-2">TAFIRE</h3>
                    <p className="text-muted-foreground mb-4">
                      Conforme SYSCOHADA
                    </p>
                    <Button variant="outline">Générer le rapport</Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Journals Overview */}
          <JournalsOverview />
        </main>
      </div>
    </div>
  );
};

export default Home;