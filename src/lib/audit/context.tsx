import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { AuditLog, FinancialSnapshot, FinancialSnapshotSummary } from './types';

interface AuditContextType {
  logs: AuditLog[];
  financialSnapshots: FinancialSnapshot[];
  logAction: (action: Omit<AuditLog, 'id' | 'timestamp' | 'userId'>) => string;
  createFinancialSnapshot: (
    description: string,
    period: string,
    summary: FinancialSnapshotSummary,
    relatedAuditLogId?: string
  ) => string;
}

const AuditContext = createContext<AuditContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_LOGS = 'comptasaas_audit_logs';
const LOCAL_STORAGE_KEY_SNAPSHOTS = 'comptasaas_financial_snapshots';

export const AuditProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [logs, setLogs] = useState<AuditLog[]>(() => {
    try {
      const storedLogs = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
      return storedLogs ? JSON.parse(storedLogs) : [];
    } catch (error) {
      console.error("Failed to parse audit logs from localStorage", error);
      return [];
    }
  });

  const [financialSnapshots, setFinancialSnapshots] = useState<FinancialSnapshot[]>(() => {
    try {
      const storedSnapshots = localStorage.getItem(LOCAL_STORAGE_KEY_SNAPSHOTS);
      return storedSnapshots ? JSON.parse(storedSnapshots) : [];
    } catch (error) {
      console.error("Failed to parse financial snapshots from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_LOGS, JSON.stringify(logs));
    } catch (error) {
      console.error("Failed to save audit logs to localStorage", error);
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_SNAPSHOTS, JSON.stringify(financialSnapshots));
    } catch (error) {
      console.error("Failed to save financial snapshots to localStorage", error);
    }
  }, [financialSnapshots]);

  const logAction = useCallback((action: Omit<AuditLog, 'id' | 'timestamp' | 'userId'>) => {
    // Placeholder for userId. In a real app, this would come from an auth context.
    const userId = 'admin_user'; // TODO: Replace with actual authenticated user ID

    const newLog: AuditLog = {
      id: crypto.randomUUID?.() || String(Date.now()), // Generate unique ID
      timestamp: new Date().toISOString(),
      userId,
      ...action,
    };
    setLogs((prevLogs) => [...prevLogs, newLog]);
    return newLog.id; // Return the ID of the created log entry
  }, []);

  const createFinancialSnapshot = useCallback((
    description: string,
    period: string,
    summary: FinancialSnapshotSummary,
    relatedAuditLogId?: string
  ) => {
    const id = crypto.randomUUID?.() || String(Date.now());
    const newSnapshot: FinancialSnapshot = {
      id,
      timestamp: new Date().toISOString(),
      description,
      period,
      summary,
      auditLogId: relatedAuditLogId,
    };
    setFinancialSnapshots((prevSnapshots) => [...prevSnapshots, newSnapshot]);

    logAction({
      actionType: 'CREATE_FINANCIAL_SNAPSHOT',
      entityType: 'FINANCIAL_SNAPSHOT',
      entityId: id,
      description: `Snapshot financier '${description}' pour la période ${period} créé.`,
      details: { snapshotId: id, period, summary, relatedAuditLogId },
    });
    return id;
  }, [logAction]);


  const value = {
    logs,
    financialSnapshots,
    logAction,
    createFinancialSnapshot,
  };

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
};

export const useAudit = () => {
  const context = useContext(AuditContext);
  if (context === undefined) {
    throw new Error('useAudit must be used within an AuditProvider');
  }
  return context;
};
