import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import type { AppSettings, TaxRate } from './types';
import { loadSettings, saveSettings } from './storage';

interface SettingsContextValue {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  // VAT helpers
  addVatRate: (rate: Omit<TaxRate, 'id'>) => void;
  updateVatRate: (id: string, partial: Partial<TaxRate>) => void;
  removeVatRate: (id: string) => void;
  setDefaultVat: (id: string | null) => void;
  setAllowNoTax: (allow: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const addVatRate = useCallback((rate: Omit<TaxRate, 'id'>) => {
    const id = crypto.randomUUID?.() ?? `vat-${Date.now()}`;
    setSettings((prev) => ({
      ...prev,
      vatRates: [...prev.vatRates, { ...rate, id }],
    }));
  }, []);

  const updateVatRate = useCallback((id: string, partial: Partial<TaxRate>) => {
    setSettings((prev) => ({
      ...prev,
      vatRates: prev.vatRates.map((r) => (r.id === id ? { ...r, ...partial } : r)),
    }));
  }, []);

  const removeVatRate = useCallback((id: string) => {
    setSettings((prev) => {
      const nextRates = prev.vatRates.filter((r) => r.id !== id);
      const nextDefault = prev.defaultVatId === id ? (nextRates[0]?.id ?? null) : prev.defaultVatId;
      return { ...prev, vatRates: nextRates, defaultVatId: nextDefault };
    });
  }, []);

  const setDefaultVat = useCallback((id: string | null) => {
    setSettings((prev) => ({ ...prev, defaultVatId: id }));
  }, []);

  const setAllowNoTax = useCallback((allow: boolean) => {
    setSettings((prev) => ({ ...prev, allowNoTax: allow }));
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, setSettings, addVatRate, updateVatRate, removeVatRate, setDefaultVat, setAllowNoTax }),
    [settings, addVatRate, updateVatRate, removeVatRate, setDefaultVat, setAllowNoTax]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
