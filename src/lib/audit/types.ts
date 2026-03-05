export interface AuditLog {
  id: string; // Unique ID for the log entry
  timestamp: string; // ISO 8601 string (e.g., new Date().toISOString())
  userId: string; // ID of the user who performed the action (placeholder for now)
  actionType: string; // e.g., 'CREATE_ENTRY', 'UPDATE_INVOICE', 'REVERT_ENTRY'
  entityType?: 'ENTRY' | 'INVOICE' | 'TIER' | 'REPORT' | 'VAT_DECLARATION' | 'ACCOUNT' | 'PERIOD_CLOSING' | 'FINANCIAL_SNAPSHOT' | string; // Type of primary entity affected
  entityId?: string; // ID of the primary entity affected
  description: string; // Human-readable summary of the action
  details?: Record<string, any>; // JSON object for additional structured data (e.g., { oldValues: {}, newValues: {}, relatedInvoiceId: 'xyz' })
  // For semantic linking, we might later add:
  // affectedEntities?: Array<{type: string, id: string, name?: string}>;
}

export interface FinancialSnapshotSummary {
  totalDebits: number;
  totalCredits: number;
  netProfitLoss: number;
  equity: number;
  assets: number;
  liabilities: number;
  // Add other key financial metrics as needed
  // For example, cash balance, specific VAT totals, etc.
  vatCollected?: number;
  vatDeductible?: number;
  vatDueOrCredit?: number;
  [key: string]: any; // Allow for extensibility
}

export interface FinancialSnapshot {
  id: string;
  timestamp: string; // When the snapshot was taken
  auditLogId?: string; // Optional: The audit log entry that triggered this snapshot
  description: string; // E.g., "Snapshot avant clôture de période 2023"
  period: string; // E.g., "2023-12" or "2023"
  summary: FinancialSnapshotSummary;
  // Potentially store raw data if needed, but summary is good for comparison
  // rawTrialBalance?: any;
  // rawBalanceSheet?: any;
}
