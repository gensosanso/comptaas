import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Sun,
  Moon,
  ChevronDown,
  Home,
  BookOpen,
  BarChart3,
  Users,
  Settings,
  LogOut,
  FileText,
  Receipt,
  Wallet,
  CreditCard,
  Calculator,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({
  children = <div className="p-6">Main content area</div>,
}: DashboardLayoutProps) => {
  const [darkMode, setDarkMode] = React.useState(false);
  const [currentYear, setCurrentYear] = React.useState("2023");
  const companyName = "ACME Cameroun SARL";
  const location = useLocation();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    // In a real implementation, this would toggle a class on the document body
    // or use a theme context to manage the theme
  };

  const navItems = [
    {
      icon: <Home size={20} />,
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
      icon: <Receipt size={20} />,
      label: "Facturation",
      href: "/invoicing",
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
      icon: <Calculator size={20} />, // Using Calculator icon for tax-related item
      label: "Déclaration TVA",
      href: "/tax/vat-declaration",
    },
    {
      icon: <FileText size={20} />, // Using FileText icon for DSF declaration
      label: "Déclaration DSF",
      href: "/tax/dsf-declaration",
    },
    {
      icon: <AlertTriangle size={20} />,
      label: "Alertes",
      href: "/alerts",
    },
    {
      icon: <Wallet size={20} />,
      label: "Trésorerie",
      href: "/cash-plan",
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
    <div className={`flex h-screen bg-background ${darkMode ? "dark" : ""}`}>
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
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

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card">
          <div className="flex items-center">
            <h2 className="font-semibold">{companyName}</h2>
            <div className="ml-4">
              <Select value={currentYear} onValueChange={setCurrentYear}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Exercice fiscal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2023">Exercice 2023</SelectItem>
                  <SelectItem value="2022">Exercice 2022</SelectItem>
                  <SelectItem value="2021">Exercice 2021</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </Button>
            <div className="flex items-center gap-2">
              <Avatar>
                <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium">Admin User</p>
                <p className="text-xs text-muted-foreground">
                  admin@example.com
                </p>
              </div>
              <ChevronDown size={16} className="text-muted-foreground" />
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
