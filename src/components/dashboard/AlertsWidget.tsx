import React, { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { computeAlerts, type AlertItem } from '@/lib/alerts/alerts';
import { Link } from 'react-router-dom';

const formatCurrency = (n: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);

const AlertsWidget: React.FC = () => {
  const [from, setFrom] = useState<string>('2025-07-01');
  const [to, setTo] = useState<string>('2025-12-31');
  const [status, setStatus] = useState<string>('');
  const alerts: AlertItem[] = useMemo(() => computeAlerts({ from, to, status: (status || undefined) as any }, { soonDueDays: 7, minOutstanding: 1 }), [from, to, status]);

  const danger = alerts.filter(a => a.severity === 'danger');
  const warning = alerts.filter(a => a.severity === 'warning');
  const info = alerts.filter(a => a.severity === 'info');

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Alertes (clients/fournisseurs)</h3>
        <div className="flex items-end gap-2">
          <div>
            <label className="text-xs text-muted-foreground">Échéance de</label>
            <input type="date" className="border rounded-md p-1 text-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">à</label>
            <input type="date" className="border rounded-md p-1 text-sm" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Statut</label>
            <select className="border rounded-md p-1 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Tous</option>
              <option value="open">Ouvert</option>
              <option value="partial">Partiel</option>
              <option value="paid">Réglé</option>
            </select>
          </div>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
        <div className="border rounded-md p-2">
          <div className="text-muted-foreground">En retard (≥30j)</div>
          <div className="text-xl font-bold">{danger.length}</div>
        </div>
        <div className="border rounded-md p-2">
          <div className="text-muted-foreground">En retard (&lt;30j)</div>
          <div className="text-xl font-bold">{warning.length}</div>
        </div>
        <div className="border rounded-md p-2">
          <div className="text-muted-foreground">À échéance ≤7j</div>
          <div className="text-xl font-bold">{info.length}</div>
        </div>
      </div>

      <div className="mt-3">
        {alerts.slice(0, 6).map(a => (
          <div key={a.id} className="flex justify-between items-center border-b py-2 last:border-b-0 text-sm">
            <div className="truncate">
              <div className="font-medium truncate">{a.partyName} · {a.docId}</div>
              <div className="text-xs text-muted-foreground">Échéance: {a.dueDate} · Jours: {a.overdueDays} · Encours: {formatCurrency(a.outstanding)}</div>
            </div>
            <span className={`text-xs px-2 py-1 rounded ${a.severity === 'danger' ? 'bg-red-100 text-red-700' : a.severity === 'warning' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>{a.severity}</span>
          </div>
        ))}
        {alerts.length > 6 && (
          <div className="text-right mt-2 text-xs">
            <Link to="/alerts" className="underline">Voir toutes les alertes</Link>
          </div>
        )}
      </div>
    </Card>
  );
};

export default AlertsWidget;
