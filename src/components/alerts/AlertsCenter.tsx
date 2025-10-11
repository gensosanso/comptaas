import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { computeAlerts, type AlertItem } from '@/lib/alerts/alerts';

const AlertsCenter: React.FC = () => {
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [status, setStatus] = useState<string>('');
  const [severity, setSeverity] = useState<string>('');

  const allAlerts: AlertItem[] = useMemo(() => computeAlerts({ from, to, status: (status || undefined) as any }, { soonDueDays: 7, minOutstanding: 1 }), [from, to, status]);
  const alerts = useMemo(() => severity ? allAlerts.filter(a => a.severity === severity) : allAlerts, [allAlerts, severity]);

  const fmt = (n: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Centre d'alertes</h1>
      <p className="text-sm text-muted-foreground">Retards et échéances à venir pour clients (411) et fournisseurs (401).</p>

      <Card className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
          <div>
            <label className="text-sm font-medium">Échéance de</label>
            <input type="date" className="border rounded-md p-2 w-full" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">à</label>
            <input type="date" className="border rounded-md p-2 w-full" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Statut</label>
            <select className="border rounded-md p-2 w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="open">Ouvert</option>
              <option value="partial">Partiel</option>
              <option value="paid">Réglé</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Gravité</label>
            <select className="border rounded-md p-2 w-full" value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="">Toutes</option>
              <option value="danger">Danger (&gt;=30j)</option>
              <option value="warning">Warning (&lt;30j)</option>
              <option value="info">Info (≤7j)</option>
            </select>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-6 text-xs font-medium text-muted-foreground">
          <div>Pièce</div>
          <div>Type</div>
          <div>Partie</div>
          <div>Échéance</div>
          <div className="text-right">Jours</div>
          <div className="text-right">Encours</div>
        </div>
        {alerts.map(a => (
          <div key={a.id} className="grid grid-cols-6 text-sm py-1 border-b last:border-b-0">
            <div className="truncate">{a.docId}</div>
            <div>{a.type === 'receivable' ? 'Client (411)' : 'Fournisseur (401)'}</div>
            <div className="truncate" title={a.partyName}>{a.partyName}</div>
            <div>{a.dueDate}</div>
            <div className="text-right">{a.overdueDays}</div>
            <div className="text-right">{fmt(a.outstanding)}</div>
          </div>
        ))}
        {alerts.length === 0 && <p className="text-sm text-muted-foreground">Aucune alerte pour les filtres sélectionnés.</p>}
      </Card>
    </div>
  );
};

export default AlertsCenter;
