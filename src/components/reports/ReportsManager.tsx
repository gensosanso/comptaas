import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  BarChart3, 
  Settings, 
  Users,
  Sync,
  Download,
  Eye,
  Plus,
  TrendingUp,
  PieChart,
  Table,
  Calendar,
  Filter,
  Star
} from 'lucide-react';
import ReportBuilder from './ReportBuilder';
import ReportTemplates from './ReportTemplates';
import MultiUserSync from '../collaboration/MultiUserSync';

const ReportsManager = () => {
  const [activeTab, setActiveTab] = useState('templates');

  const reportFeatures = [
    {
      id: 'templates',
      title: 'Modèles de Rapports',
      icon: <FileText className="h-5 w-5" />,
      description: 'Rapports prédéfinis pour l\'analyse comptable',
      component: <ReportTemplates />
    },
    {
      id: 'builder',
      title: 'Générateur de Rapports',
      icon: <BarChart3 className="h-5 w-5" />,
      description: 'Créez vos propres rapports personnalisés',
      component: <ReportBuilder />
    },
    {
      id: 'collaboration',
      title: 'Collaboration',
      icon: <Users className="h-5 w-5" />,
      description: 'Synchronisation multi-utilisateurs et gestion des conflits',
      component: <MultiUserSync />
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-lg">
          <BarChart3 className="h-8 w-8 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Rapports & Collaboration</h1>
          <p className="text-muted-foreground">
            Générez des rapports personnalisés et collaborez en temps réel
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {reportFeatures.map((feature) => (
            <TabsTrigger
              key={feature.id}
              value={feature.id}
              className="flex items-center gap-2 px-4 py-2"
            >
              {feature.icon}
              <span className="hidden sm:inline">{feature.title}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {reportFeatures.map((feature) => (
          <TabsContent key={feature.id} value={feature.id} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  {feature.icon}
                  {feature.title}
                </CardTitle>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardHeader>
              <CardContent>
                {feature.component}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default ReportsManager;
