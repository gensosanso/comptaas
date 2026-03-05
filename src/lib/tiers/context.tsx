import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Tier } from './types';

interface TiersContextValue {
  tiers: Tier[];
  addTier: (t: Omit<Tier, 'id'> & { id?: string }) => string;
  updateTier: (id: string, partial: Partial<Tier>) => void;
  removeTier: (id: string) => void;
}

const STORAGE_KEY = 'comptasaas:tiers';

const TiersContext = createContext<TiersContextValue | undefined>(undefined);

export const TiersProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [tiers, setTiers] = useState<Tier[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Tier[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tiers));
  }, [tiers]);

  const addTier = useCallback((t: Omit<Tier, 'id'> & { id?: string }) => {
    const id = t.id ?? (crypto.randomUUID?.() ?? `tier-${Date.now()}-${Math.random()}`);
    const next: Tier = { ...t, id } as Tier;
    setTiers(prev => [...prev, next]);
    return id;
  }, []);

  const updateTier = useCallback((id: string, partial: Partial<Tier>) => {
    setTiers(prev => prev.map(x => (x.id === id ? { ...x, ...partial } : x)));
  }, []);

  const removeTier = useCallback((id: string) => {
    setTiers(prev => prev.filter(x => x.id !== id));
  }, []);

  const value = useMemo<TiersContextValue>(() => ({ tiers, addTier, updateTier, removeTier }), [tiers, addTier, updateTier, removeTier]);

  return <TiersContext.Provider value={value}>{children}</TiersContext.Provider>;
};

export function useTiers() {
  const ctx = useContext(TiersContext);
  if (!ctx) throw new Error('useTiers must be used within TiersProvider');
  return ctx;
}
