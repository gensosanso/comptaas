import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAudit } from '@/lib/audit/context'; // Import useAudit

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId?: string;
  level: number;
  isActive: boolean;
  description?: string;
}

interface AccountsContextValue {
  accounts: Account[];
  addAccount: (a: Omit<Account, 'id'> & { id?: string }) => string;
  updateAccount: (id: string, partial: Partial<Account>) => void;
  removeAccount: (id: string) => void;
  addAccountsBulk: (list: Account[]) => void;
}

const STORAGE_KEY = 'comptasaas:accounts';

const AccountsContext = createContext<AccountsContextValue | undefined>(undefined);

export const AccountsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Account[];
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  }, [accounts]);

  const { logAction } = useAudit(); // Use the audit hook

  const addAccount = useCallback((a: Omit<Account, 'id'> & { id?: string }) => {
    const id = a.id ?? (crypto.randomUUID?.() ?? `acc-${Date.now()}-${Math.random()}`);
    const next: Account = { ...a, id } as Account;
    setAccounts(prev => [...prev, next]);
    logAction({
      actionType: 'CREATE_ACCOUNT',
      entityType: 'ACCOUNT',
      entityId: id,
      description: `Compte '${next.name}' (Code: ${next.code}) créé.`,
      details: { account: next },
    });
    return id;
  }, [logAction]);

  const addAccountsBulk = useCallback((list: Account[]) => {
    setAccounts(prev => {
      const existingIds = new Set(prev.map(a => a.id));
      const toAdd = list.filter(a => !existingIds.has(a.id));
      if (toAdd.length > 0) {
        logAction({
          actionType: 'ADD_ACCOUNTS_BULK',
          entityType: 'ACCOUNT',
          entityId: 'BULK',
          description: `${toAdd.length} comptes ajoutés en masse.`,
          details: { newAccounts: toAdd.map(a => ({ id: a.id, code: a.code, name: a.name })) },
        });
      }
      return [...prev, ...toAdd];
    });
  }, [logAction]);

  const updateAccount = useCallback((id: string, partial: Partial<Account>) => {
    setAccounts(prev => {
      const oldAccount = prev.find(a => a.id === id);
      if (oldAccount) {
        logAction({
          actionType: 'UPDATE_ACCOUNT',
          entityType: 'ACCOUNT',
          entityId: id,
          description: `Compte '${oldAccount.name}' (Code: ${oldAccount.code}) mis à jour.`,
          details: { oldValues: oldAccount, newValues: partial },
        });
      }
      return prev.map(a => (a.id === id ? { ...a, ...partial } : a));
    });
  }, [logAction]);

  const removeAccount = useCallback((id: string) => {
    setAccounts(prev => {
      const oldAccount = prev.find(a => a.id === id);
      if (oldAccount) {
        logAction({
          actionType: 'REMOVE_ACCOUNT',
          entityType: 'ACCOUNT',
          entityId: id,
          description: `Compte '${oldAccount.name}' (Code: ${oldAccount.code}) supprimé.`,
          details: { account: oldAccount },
        });
      }
      return prev.filter(a => a.id !== id);
    });
  }, [logAction]);

  const value = useMemo<AccountsContextValue>(
    () => ({ accounts, addAccount, updateAccount, removeAccount, addAccountsBulk }),
    [accounts, addAccount, updateAccount, removeAccount, addAccountsBulk]
  );

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
};

export function useAccounts() {
  const ctx = useContext(AccountsContext);
  if (!ctx) throw new Error('useAccounts must be used within AccountsProvider');
  return ctx;
}
