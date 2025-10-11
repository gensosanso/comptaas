import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShoppingCart, 
  Receipt, 
  Wallet, 
  CreditCard, 
  Users, 
  FileText,
  BookOpen,
  Calculator
} from 'lucide-react';
import JournalAchat from './JournalAchat';
import JournalVente from './JournalVente';
import JournalCaisse from './JournalCaisse';
import JournalBanque from './JournalBanque';
import JournalPaie from './JournalPaie';
import JournalOperationsDiverses from './JournalOperationsDiverses';

const JournalsManager = () => {
  const [activeTab, setActiveTab] = useState('achats');

  const journalTypes = [
    {
      id: 'achats',
      title: 'Journal des Achats',
      icon: <ShoppingCart className="h-5 w-5" />,
      description: 'Enregistrement des achats de marchandises et services',
      component: <JournalAchat />
    },
    {
      id: 'ventes',
      title: 'Journal des Ventes',
      icon: <Receipt className="h-5 w-5" />,
      description: 'Enregistrement des ventes de biens et services',
      component: <JournalVente />
    },
    {
      id: 'caisse',
      title: 'Journal de Caisse',
      icon: <Wallet className="h-5 w-5" />,
      description: 'Mouvements d\'espèces en caisse',
      component: <JournalCaisse />
    },
    {
      id: 'banque',
      title: 'Journal de Banque',
      icon: <CreditCard className="h-5 w-5" />,
      description: 'Mouvements bancaires et opérations sur comptes',
      component: <JournalBanque />
    },
    {
      id: 'paie',
      title: 'Journal de Paie',
      icon: <Users className="h-5 w-5" />,
      description: 'Enregistrement des salaires et charges sociales',
      component: <JournalPaie />
    },
    {
      id: 'operations-diverses',
      title: 'Journal des Opérations Diverses',
      icon: <FileText className="h-5 w-5" />,
      description: 'Autres opérations comptables diverses',
      component: <JournalOperationsDiverses />
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Journaux Comptables</h1>
          <p className="text-muted-foreground">
            Gestion des journaux spécialisés selon les normes OHADA
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          {journalTypes.map((journal) => (
            <TabsTrigger
              key={journal.id}
              value={journal.id}
              className="flex items-center gap-2 px-3 py-2"
            >
              {journal.icon}
              <span className="hidden sm:inline">{journal.title.split(' ')[1]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {journalTypes.map((journal) => (
          <TabsContent key={journal.id} value={journal.id} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  {journal.icon}
                  {journal.title}
                </CardTitle>
                <p className="text-muted-foreground">{journal.description}</p>
              </CardHeader>
              <CardContent>
                {journal.component}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default JournalsManager;
