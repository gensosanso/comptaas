import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import type { AppSettings, TaxRate, Company, Client, Article, Invoice, InvoiceStatus } from './types';
import { loadSettings, saveSettings } from './storage';
import { useAudit } from '@/lib/audit/context';

interface SettingsContextValue {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  // VAT helpers
  addVatRate: (rate: Omit<TaxRate, 'id'>) => void;
  updateVatRate: (id: string, partial: Partial<TaxRate>) => void;
  removeVatRate: (id: string) => void;
  setDefaultVat: (id: string | null) => void;
  setAllowNoTax: (allow: boolean) => void;
  // Company helpers
  addCompany: (c: Omit<Company, 'id'>) => string;
  updateCompany: (id: string, partial: Partial<Company>) => void;
  removeCompany: (id: string) => void;
  setActiveCompany: (id: string | null) => void;
  // Clients
  addClient: (c: Omit<Client, 'id'>) => string;
  updateClient: (id: string, partial: Partial<Client>) => void;
  removeClient: (id: string) => void;
  // Articles
  addArticle: (a: Omit<Article, 'id'>) => string;
  updateArticle: (id: string, partial: Partial<Article>) => void;
  removeArticle: (id: string) => void;
  // Invoices
  addInvoice: (inv: Omit<Invoice, 'id'>) => string;
  updateInvoice: (id: string, partial: Partial<Invoice>) => void;
  removeInvoice: (id: string) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const { logAction } = useAudit();

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const addVatRate = useCallback((rate: Omit<TaxRate, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `vat-${Date.now()}`;
    const newRate = { ...rate, id };
    setSettings((prev) => ({
      ...prev,
      vatRates: [...prev.vatRates, newRate],
    }));
    logAction({
      actionType: 'CREATE_VAT_RATE',
      entityType: 'TAX_RATE',
      entityId: id,
      description: `Taux de TVA '${newRate.name}' (${newRate.rate}%) créé.`,
      details: { vatRate: newRate },
    });
    return id; // Return id for consistency with other add functions
  }, [logAction]);

  const updateVatRate = useCallback((id: string, partial: Partial<TaxRate>) => {
    setSettings((prev) => {
      const oldRate = prev.vatRates.find((r) => r.id === id);
      if (oldRate) {
        logAction({
          actionType: 'UPDATE_VAT_RATE',
          entityType: 'TAX_RATE',
          entityId: id,
          description: `Taux de TVA '${oldRate.name}' mis à jour.`,
          details: { oldValues: oldRate, newValues: partial },
        });
      }
      return {
        ...prev,
        vatRates: prev.vatRates.map((r) => (r.id === id ? { ...r, ...partial } : r)),
      };
    });
  }, [logAction]);

  const removeVatRate = useCallback((id: string) => {
    setSettings((prev) => {
      const oldRate = prev.vatRates.find((r) => r.id === id);
      const nextRates = prev.vatRates.filter((r) => r.id !== id);
      const nextDefault = prev.defaultVatId === id ? (nextRates[0]?.id ?? null) : prev.defaultVatId;
      if (oldRate) {
        logAction({
          actionType: 'REMOVE_VAT_RATE',
          entityType: 'TAX_RATE',
          entityId: id,
          description: `Taux de TVA '${oldRate.name}' supprimé.`,
          details: { vatRate: oldRate },
        });
      }
      return { ...prev, vatRates: nextRates, defaultVatId: nextDefault };
    });
  }, [logAction]);

  const setDefaultVat = useCallback((id: string | null) => {
    setSettings((prev) => {
      logAction({
        actionType: 'SET_DEFAULT_VAT',
        entityType: 'APP_SETTING',
        entityId: 'defaultVatId',
        description: `Taux de TVA par défaut défini à '${id || 'aucun'}'.`,
        details: { oldDefaultVatId: prev.defaultVatId, newDefaultVatId: id },
      });
      return { ...prev, defaultVatId: id };
    });
  }, [logAction]);

  const setAllowNoTax = useCallback((allow: boolean) => {
    setSettings((prev) => {
      logAction({
        actionType: 'SET_ALLOW_NO_TAX',
        entityType: 'APP_SETTING',
        entityId: 'allowNoTax',
        description: `Option 'Autoriser pas de TVA' définie à '${allow}'.`,
        details: { oldValue: prev.allowNoTax, newValue: allow },
      });
      return { ...prev, allowNoTax: allow };
    });
  }, [logAction]);

  // Companies
  const addCompany = useCallback((c: Omit<Company, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `co-${Date.now()}`;
    const newCompany = { ...c, id };
    setSettings((prev) => ({
      ...prev,
      companies: [...prev.companies, newCompany],
      activeCompanyId: prev.activeCompanyId ?? id,
    }));
    logAction({
      actionType: 'CREATE_COMPANY',
      entityType: 'COMPANY',
      entityId: id,
      description: `Société '${newCompany.raisonSociale}' créée.`,
      details: { company: newCompany },
    });
    return id;
  }, []);

  const updateCompany = useCallback((id: string, partial: Partial<Company>) => {
    setSettings((prev) => {
      const oldCompany = prev.companies.find((co) => co.id === id);
      if (oldCompany) {
        logAction({
          actionType: 'UPDATE_COMPANY',
          entityType: 'COMPANY',
          entityId: id,
          description: `Société '${oldCompany.raisonSociale}' mise à jour.`,
          details: { oldValues: oldCompany, newValues: partial },
        });
      }
      return {
        ...prev,
        companies: prev.companies.map((co) => (co.id === id ? { ...co, ...partial } : co)),
      };
    });
  }, [logAction]);

  const removeCompany = useCallback((id: string) => {
    setSettings((prev) => {
      const oldCompany = prev.companies.find((c) => c.id === id);
      const nextCompanies = prev.companies.filter((c) => c.id !== id);
      const nextActive = prev.activeCompanyId === id ? (nextCompanies[0]?.id ?? null) : prev.activeCompanyId;
      if (oldCompany) {
        logAction({
          actionType: 'REMOVE_COMPANY',
          entityType: 'COMPANY',
          entityId: id,
          description: `Société '${oldCompany.raisonSociale}' supprimée.`,
          details: { company: oldCompany },
        });
      }
      return { ...prev, companies: nextCompanies, activeCompanyId: nextActive };
    });
  }, [logAction]);

  const setActiveCompany = useCallback((id: string | null) => {
    setSettings((prev) => {
      const companyName = prev.companies.find(c => c.id === id)?.raisonSociale || 'N/A';
      logAction({
        actionType: 'SET_ACTIVE_COMPANY',
        entityType: 'APP_SETTING',
        entityId: 'activeCompanyId',
        description: `Société active définie à '${companyName}' (ID: ${id || 'aucun'}).`,
        details: { oldCompanyId: prev.activeCompanyId, newCompanyId: id, companyName },
      });
      return { ...prev, activeCompanyId: id };
    });
  }, [logAction]);

  // Clients
  const addClient = useCallback((c: Omit<Client, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `cl-${Date.now()}`;
    const newClient = { ...c, id };
    setSettings((prev) => ({
      ...prev,
      clients: [...(prev.clients ?? []), newClient],
    }));
    logAction({
      actionType: 'CREATE_CLIENT',
      entityType: 'CLIENT',
      entityId: id,
      description: `Client '${newClient.raisonSociale}' créé.`,
      details: { client: newClient },
    });
    return id;
  }, []);

  const updateClient = useCallback((id: string, partial: Partial<Client>) => {
    setSettings((prev) => {
      const oldClient = (prev.clients ?? []).find((cl) => cl.id === id);
      if (oldClient) {
        logAction({
          actionType: 'UPDATE_CLIENT',
          entityType: 'CLIENT',
          entityId: id,
          description: `Client '${oldClient.raisonSociale}' mis à jour.`,
          details: { oldValues: oldClient, newValues: partial },
        });
      }
      return {
        ...prev,
        clients: (prev.clients ?? []).map((cl) => (cl.id === id ? { ...cl, ...partial } : cl)),
      };
    });
  }, [logAction]);

  const removeClient = useCallback((id: string) => {
    setSettings((prev) => {
      const oldClient = (prev.clients ?? []).find((cl) => cl.id === id);
      if (oldClient) {
        logAction({
          actionType: 'REMOVE_CLIENT',
          entityType: 'CLIENT',
          entityId: id,
          description: `Client '${oldClient.raisonSociale}' supprimé.`,
          details: { client: oldClient },
        });
      }
      return {
        ...prev,
        clients: (prev.clients ?? []).filter((cl) => cl.id !== id),
      };
    });
  }, [logAction]);

  // Articles
  const addArticle = useCallback((a: Omit<Article, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `ar-${Date.now()}`;
    const newArticle = { ...a, id };
    setSettings((prev) => ({
      ...prev,
      articles: [...(prev.articles ?? []), newArticle],
    }));
    logAction({
      actionType: 'CREATE_ARTICLE',
      entityType: 'ARTICLE',
      entityId: id,
      description: `Article '${newArticle.name}' créé.`,
      details: { article: newArticle },
    });
    return id;
  }, []);

  const updateArticle = useCallback((id: string, partial: Partial<Article>) => {
    setSettings((prev) => {
      const oldArticle = (prev.articles ?? []).find((ar) => ar.id === id);
      if (oldArticle) {
        logAction({
          actionType: 'UPDATE_ARTICLE',
          entityType: 'ARTICLE',
          entityId: id,
          description: `Article '${oldArticle.name}' mis à jour.`,
          details: { oldValues: oldArticle, newValues: partial },
        });
      }
      return {
        ...prev,
        articles: (prev.articles ?? []).map((ar) => (ar.id === id ? { ...ar, ...partial } : ar)),
      };
    });
  }, [logAction]);

  const removeArticle = useCallback((id: string) => {
    setSettings((prev) => {
      const oldArticle = (prev.articles ?? []).find((ar) => ar.id === id);
      if (oldArticle) {
        logAction({
          actionType: 'REMOVE_ARTICLE',
          entityType: 'ARTICLE',
          entityId: id,
          description: `Article '${oldArticle.name}' supprimé.`,
          details: { article: oldArticle },
        });
      }
      return {
        ...prev,
        articles: (prev.articles ?? []).filter((ar) => ar.id !== id),
      };
    });
  }, [logAction]);

  // Invoices
  const addInvoice = useCallback((inv: Omit<Invoice, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `inv-${Date.now()}`;
    const newInvoice = { ...inv, id };
    setSettings((prev) => ({
      ...prev,
      invoices: [...(prev.invoices ?? []), newInvoice],
    }));
    logAction({
      actionType: 'CREATE_INVOICE',
      entityType: 'INVOICE',
      entityId: id,
      description: `Facture '${newInvoice.number}' créée pour le client '${newInvoice.clientId}'.`,
      details: { invoice: newInvoice },
    });
    return id;
  }, []);

  const updateInvoice = useCallback((id: string, partial: Partial<Invoice>) => {
    setSettings((prev) => {
      const oldInvoice = (prev.invoices ?? []).find((i) => i.id === id);
      if (oldInvoice) {
        logAction({
          actionType: 'UPDATE_INVOICE',
          entityType: 'INVOICE',
          entityId: id,
          description: `Facture '${oldInvoice.number}' mise à jour.`,
          details: { oldValues: oldInvoice, newValues: partial },
        });
      }
      return {
        ...prev,
        invoices: (prev.invoices ?? []).map((i) => (i.id === id ? { ...i, ...partial } : i)),
      };
    });
  }, [logAction]);

  const removeInvoice = useCallback((id: string) => {
    setSettings((prev) => {
      const oldInvoice = (prev.invoices ?? []).find((i) => i.id === id);
      if (oldInvoice) {
        logAction({
          actionType: 'REMOVE_INVOICE',
          entityType: 'INVOICE',
          entityId: id,
          description: `Facture '${oldInvoice.number}' supprimée.`,
          details: { invoice: oldInvoice },
        });
      }
      return {
        ...prev,
        invoices: (prev.invoices ?? []).filter((i) => i.id !== id),
      };
    });
  }, [logAction]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      setSettings,
      addVatRate,
      updateVatRate,
      removeVatRate,
      setDefaultVat,
      setAllowNoTax,
      addCompany,
      updateCompany,
      removeCompany,
      setActiveCompany,
      addClient,
      updateClient,
      removeClient,
      addArticle,
      updateArticle,
      removeArticle,
      addInvoice,
      updateInvoice,
      removeInvoice,
    }),
    [
      settings,
      addVatRate,
      updateVatRate,
      removeVatRate,
      setDefaultVat,
      setAllowNoTax,
      addCompany,
      updateCompany,
      removeCompany,
      setActiveCompany,
      addClient,
      updateClient,
      removeClient,
      addArticle,
      updateArticle,
      removeArticle,
      addInvoice,
      updateInvoice,
      removeInvoice,
    ]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
