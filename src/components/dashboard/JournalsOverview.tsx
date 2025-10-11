import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShoppingCart, 
  Receipt, 
  Wallet, 
  CreditCard, 
  Users, 
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';

const JournalsOverview = () => {
  // Données simulées pour l'aperçu
  const journalsData = [
    {
      id: 'achats',
      title: 'Journal des Achats',
      icon: <ShoppingCart className="h-6 w-6" />,
      count: 24,
      amount: 12500000,
      trend: '+12%',
      trendUp: true,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      href: '/journals?tab=achats'
    },
    {
      id: 'ventes',
      title: 'Journal des Ventes',
      icon: <Receipt className="h-6 w-6" />,
      count: 18,
      amount: 18750000,
      trend: '+8%',
      trendUp: true,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      href: '/journals?tab=ventes'
    },
    {
      id: 'caisse',
      title: 'Journal de Caisse',
      icon: <Wallet className="h-6 w-6" />,
      count: 45,
      amount: 3200000,
      trend: '-3%',
      trendUp: false,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      href: '/journals?tab=caisse'
    },
    {
      id: 'banque',
      title: 'Journal de Banque',
      icon: <CreditCard className="h-6 w-6" />,
      count: 32,
      amount: 45000000,
      trend: '+15%',
      trendUp: true,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      href: '/journals?tab=banque'
    },
    {
      id: 'paie',
      title: 'Journal de Paie',
      icon: <Users className="h-6 w-6" />,
      count: 4,
      amount: 2800000,
      trend: '+5%',
      trendUp: true,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
      href: '/journals?tab=paie'
    },
    {
      id: 'operations-diverses',
      title: 'Opérations Diverses',
      icon: <FileText className="h-6 w-6" />,
      count: 12,
      amount: 850000,
      trend: '+2%',
      trendUp: true,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      href: '/journals?tab=operations-diverses'
    }
  ];

  const totalOperations = journalsData.reduce((sum, journal) => sum + journal.count, 0);
  const totalAmount = journalsData.reduce((sum, journal) => sum + journal.amount, 0);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Journaux Comptables</h2>
          <p className="text-muted-foreground">
            Aperçu des journaux spécialisés et des opérations comptables
          </p>
        </div>
        <Link to="/journals">
          <Button className="gap-2">
            <FileText className="h-4 w-4" />
            Voir tous les journaux
          </Button>
        </Link>
      </div>

      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Opérations</p>
                <p className="text-2xl font-bold">{totalOperations}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Montant Total</p>
                <p className="text-2xl font-bold">
                  {totalAmount.toLocaleString('fr-FR')} XAF
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Période</p>
                <p className="text-2xl font-bold">Janvier 2024</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grille des journaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {journalsData.map((journal) => (
          <Link key={journal.id} to={journal.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${journal.bgColor}`}>
                    <div className={journal.color}>
                      {journal.icon}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {journal.trendUp ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className={`text-sm font-medium ${
                      journal.trendUp ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {journal.trend}
                    </span>
                  </div>
                </div>
                <CardTitle className="text-lg">{journal.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Opérations</span>
                    <span className="font-semibold">{journal.count}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Montant</span>
                    <span className="font-semibold">
                      {journal.amount.toLocaleString('fr-FR')} XAF
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Actions rapides */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/journals?tab=achats">
              <Button variant="outline" className="w-full justify-start gap-2">
                <ShoppingCart className="h-4 w-4" />
                Nouvel Achat
              </Button>
            </Link>
            <Link to="/journals?tab=ventes">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Receipt className="h-4 w-4" />
                Nouvelle Vente
              </Button>
            </Link>
            <Link to="/journals?tab=caisse">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Wallet className="h-4 w-4" />
                Opération Caisse
              </Button>
            </Link>
            <Link to="/journals?tab=banque">
              <Button variant="outline" className="w-full justify-start gap-2">
                <CreditCard className="h-4 w-4" />
                Opération Banque
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JournalsOverview;