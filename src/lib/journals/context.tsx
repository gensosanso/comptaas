import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Journal, Entry } from './types';
import { useSettings } from '@/lib/settings/context';
import { useAudit } from '@/lib/audit/context'; // Import useAudit

interface JournalsContextValue {
  journals: Journal[];
  entries: Entry[];
  addJournal: (j: Omit<Journal, 'id'> & { id?: string }) => string;
  updateJournal: (id: string, partial: Partial<Journal>) => void;
  removeJournal: (id: string) => void;
  addEntry: (e: Omit<Entry, 'id'> & { id?: string }) => string;
  updateEntry: (id: string, partial: Partial<Entry>) => void;
  removeEntry: (id: string) => void;
  revertEntry: (originalEntryId: string, reversalDate?: string) => string;
  letterLines: (refs: { entryId: string; lineId: string }[], reference?: string) => string;
  unletterLines: (refs: { entryId: string; lineId: string }[]) => number;
}

const STORAGE_KEY = 'comptasaas:journal_data';

type StoredShape = { journals: Journal[]; entries: Entry[] };

const DEFAULT_JOURNALS: Journal[] = [
  { id: 'J-ACH', code: 'ACH', intitule: 'Journal des Achats', type: 'Achat', actif: true },
  { id: 'J-VTE', code: 'VTE', intitule: 'Journal des Ventes', type: 'Vente', actif: true },
  { id: 'J-BQ', code: 'BQ', intitule: 'Journal de Banque', type: 'Banque', actif: true },
  { id: 'J-CAI', code: 'CAI', intitule: 'Journal de Caisse', type: 'Caisse', actif: true },
  { id: 'J-PAIE', code: 'PAIE', intitule: 'Journal de Paie', type: 'Paie', actif: true },
  { id: 'J-OD', code: 'OD', intitule: 'Opérations diverses', type: 'OD', actif: true },
];

const JournalsContext = createContext<JournalsContextValue | undefined>(undefined);

export const JournalsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [journals, setJournals] = useState<Journal[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_JOURNALS;
      const parsed = JSON.parse(raw) as StoredShape;
      const js = Array.isArray(parsed?.journals) ? parsed.journals : DEFAULT_JOURNALS;
      return js.length ? js : DEFAULT_JOURNALS;
    } catch {
      return DEFAULT_JOURNALS;
    }
  });

  const [entries, setEntries] = useState<Entry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as StoredShape;
      return Array.isArray(parsed?.entries) ? parsed.entries : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const toStore: StoredShape = { journals, entries };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
  }, [journals, entries]);

  // active company for tagging
  const { settings } = useSettings();
  const { logAction } = useAudit(); // Use the audit hook

  const addJournal = useCallback((j: Omit<Journal, 'id'> & { id?: string }) => {
    const id = j.id ?? (crypto.randomUUID?.() ?? `journal-${Date.now()}`);
    const newJournal = { ...j, id } as Journal;
    setJournals(prev => [...prev, newJournal]);
    logAction({
      actionType: 'CREATE_JOURNAL',
      entityType: 'JOURNAL',
      entityId: id,
      description: `Journal '${newJournal.intitule}' (Code: ${newJournal.code}) créé.`,
      details: {
        id: newJournal.id,
        code: newJournal.code,
        intitule: newJournal.intitule,
        type: newJournal.type,
      },
    });
    return id;
  }, [logAction]);

  const updateJournal = useCallback((id: string, partial: Partial<Journal>) => {
    setJournals(prev => {
      const oldJournal = prev.find(x => x.id === id);
      if (oldJournal) {
        const updatedJournal = { ...oldJournal, ...partial };
        logAction({
          actionType: 'UPDATE_JOURNAL',
          entityType: 'JOURNAL',
          entityId: id,
          description: `Journal '${oldJournal.intitule}' mis à jour.`,
          details: {
            oldValues: { ...oldJournal },
            newValues: { ...partial },
            currentIntitule: updatedJournal.intitule,
            currentCode: updatedJournal.code,
          },
        });
        return prev.map(x => (x.id === id ? updatedJournal : x));
      }
      return prev;
    });
  }, [logAction]);

  const removeJournal = useCallback((id: string) => {
    setJournals(prev => {
      const oldJournal = prev.find(x => x.id === id);
      if (oldJournal) {
        logAction({
          actionType: 'REMOVE_JOURNAL',
          entityType: 'JOURNAL',
          entityId: id,
          description: `Journal '${oldJournal.intitule}' (Code: ${oldJournal.code}) supprimé.`,
          details: {
            id: oldJournal.id,
            code: oldJournal.code,
            intitule: oldJournal.intitule,
          },
        });
      }
      return prev.filter(x => x.id !== id);
    });
    setEntries(prev => prev.filter(e => e.journalId !== id));
  }, [logAction]);

  const addEntry = useCallback((e: Omit<Entry, 'id'> & { id?: string }) => {
    const id = e.id ?? (crypto.randomUUID?.() ?? `entry-${Date.now()}-${Math.random()}`);
    const newEntry = { ...e, id, companyId: (e as any).companyId ?? settings.activeCompanyId, status: e.status ?? 'posted' } as Entry; // Set default status to 'posted'
    setEntries(prev => [...prev, newEntry]);
    logAction({
      actionType: 'CREATE_ENTRY',
      entityType: 'ENTRY',
      entityId: id,
      description: `Écriture comptable #${id} ('${newEntry.libelle}') créée.`,
      details: {
        id: newEntry.id,
        date: newEntry.date,
        libelle: newEntry.libelle,
        journalId: newEntry.journalId,
        linesSummary: newEntry.lignes.map(l => ({ 
          compte: l.compteCode || l.compteId, 
          debit: l.debit, 
          credit: l.credit 
        })),
      },
    });
    return id;
  }, [settings.activeCompanyId, logAction]);

  const updateEntry = useCallback((id: string, partial: Partial<Entry>) => {
    setEntries(prev => {
      const oldEntry = prev.find(x => x.id === id);
      if (oldEntry) {
        const updatedEntry = { ...oldEntry, ...partial };
        logAction({
          actionType: 'UPDATE_ENTRY',
          entityType: 'ENTRY',
          entityId: id,
          description: `Écriture comptable #${id} ('${oldEntry.libelle}') mise à jour.`,
          details: {
            oldValues: { ...oldEntry },
            newValues: { ...partial },
            currentLibelle: updatedEntry.libelle,
          },
        });
        return prev.map(x => (x.id === id ? updatedEntry : x));
      }
      return prev;
    });
  }, [logAction]);

  const removeEntry = useCallback((id: string) => {
    setEntries(prev => {
      const oldEntry = prev.find(x => x.id === id);
      if (oldEntry) {
        logAction({
          actionType: 'REMOVE_ENTRY',
          entityType: 'ENTRY',
          entityId: id,
          description: `Écriture comptable #${id} ('${oldEntry.libelle}') supprimée.`,
          details: {
            id: oldEntry.id,
            date: oldEntry.date,
            libelle: oldEntry.libelle,
            journalId: oldEntry.journalId,
          },
        });
      }
      return prev.filter(x => x.id !== id);
    });
  }, [logAction]);

  // Lettrage: affecte un même lettrageId à un ensemble de lignes, en s'assurant de l'équilibre exact
  const letterLines = useCallback((refs: { entryId: string; lineId: string }[], reference?: string) => {
    if (!refs.length) return '';
    // Calcul du solde: somme(debit) - somme(credit) sur les lignes sélectionnées
    const extract = (e: Entry) => new Map(e.lignes.map(l => [l.id, l]));
    const entryMap = new Map(entries.map(e => [e.id, extract(e)]));
    let totalDebit = 0;
    let totalCredit = 0;
    const affectedEntryDetails: { entryId: string; lineId: string; libelle?: string; compte?: string }[] = [];

    for (const r of refs) {
      const lm = entryMap.get(r.entryId);
      const line = lm?.get(r.lineId);
      if (line) {
        totalDebit += line.debit || 0;
        totalCredit += line.credit || 0;
        affectedEntryDetails.push({ entryId: r.entryId, lineId: r.lineId, libelle: line.libelle, compte: line.compteCode });
      }
    }
    const isBalanced = Math.abs(totalDebit - totalCredit) < 1e-6;
    if (!isBalanced) {
      throw new Error('Sélection non équilibrée (débit ≠ crédit).');
    }
    const lettrageId = reference && reference.trim() ? reference.trim() : (crypto.randomUUID?.() ?? `LET-${Date.now()}`);
    setEntries(prev => prev.map(e => {
      const need = refs.filter(r => r.entryId === e.id).map(r => r.lineId);
      if (need.length === 0) return e;
      return {
        ...e,
        lignes: e.lignes.map(l => need.includes(l.id) ? { ...l, lettrageId } : l),
      };
    }));
    logAction({
      actionType: 'LETTER_LINES',
      entityType: 'ENTRY_LINE',
      entityId: lettrageId, // Grouped by lettrageId
      description: `Lignes comptables lettrées avec la référence '${lettrageId}'.`,
      details: {
        lettrageId,
        affectedLines: affectedEntryDetails,
        totalDebit,
        totalCredit,
      },
    });
    return lettrageId;
  }, [entries, logAction]);

  // Dé-lettrage: retire le lettrageId des lignes ciblées
  const unletterLines = useCallback((refs: { entryId: string; lineId: string }[]) => {
    if (!refs.length) return 0;
    let count = 0;
    const affectedEntryDetails: { entryId: string; lineId: string; libelle?: string; compte?: string }[] = [];
    setEntries(prev => prev.map(e => {
      const ids = new Set(refs.filter(r => r.entryId === e.id).map(r => r.lineId));
      if (ids.size === 0) return e;
      const lignes = e.lignes.map(l => {
        if (ids.has(l.id) && l.lettrageId) {
          count++;
          affectedEntryDetails.push({ entryId: e.id, lineId: l.id, libelle: l.libelle, compte: l.compteCode });
          const { lettrageId, ...rest } = l as any;
          return rest;
        }
        return l;
      });
      return { ...e, lignes };
    }));
    logAction({
      actionType: 'UNLETTER_LINES',
      entityType: 'ENTRY_LINE',
      entityId: 'N/A', // No single entityId for unlettering, could use a list of affected
      description: `${count} lignes comptables dé-lettrées.`,
      details: {
        affectedLines: affectedEntryDetails,
        count,
      },
    });
    return count;
  }, [logAction]);

  const revertEntry = useCallback((originalEntryId: string, reversalDate?: string) => {
    const originalEntry = entries.find(e => e.id === originalEntryId);
    if (!originalEntry) {
      throw new Error(`Écriture originale avec l'ID ${originalEntryId} non trouvée.`);
    }
    if (originalEntry.status === 'reversed') {
      throw new Error(`L'écriture ${originalEntryId} est déjà réversée.`);
    }

    // 1. Create the reversal entry
    const newReversalEntry: Entry = {
      ...originalEntry,
      id: crypto.randomUUID?.() ?? `reversal-${Date.now()}-${Math.random()}`,
      date: reversalDate || new Date().toISOString().slice(0, 10), // Use provided date or current date
      libelle: `Annulation: ${originalEntry.libelle}`,
      lignes: originalEntry.lignes.map(line => ({
        ...line,
        id: crypto.randomUUID?.() ?? `reversal-line-${Date.now()}-${Math.random()}`,
        debit: line.credit, // Debit becomes credit
        credit: line.debit, // Credit becomes debit
      })),
      status: 'posted', // Reversal entry is also posted
      isReversal: true,
      reversesEntryId: originalEntry.id,
    };

    // 2. Add the new reversal entry
    const reversalEntryId = addEntry(newReversalEntry);

    // 3. Update the original entry's status
    setEntries(prev => prev.map(e => {
      if (e.id === originalEntryId) {
        return { ...e, status: 'reversed', revertedByEntryId: reversalEntryId };
      }
      return e;
    }));

    // 4. Log the reversal action for the original entry
    logAction({
      actionType: 'REVERT_ENTRY',
      entityType: 'ENTRY',
      entityId: originalEntryId,
      description: `Écriture comptable #${originalEntryId} ('${originalEntry.libelle}') réversée par l'écriture #${reversalEntryId}.`,
      details: {
        originalEntryId: originalEntryId,
        reversalEntryId: reversalEntryId,
        originalLibelle: originalEntry.libelle,
      },
    });

    return reversalEntryId;
  }, [entries, addEntry, logAction]);

  const value = useMemo<JournalsContextValue>(() => ({
    journals,
    entries,
    addJournal,
    updateJournal,
    removeJournal,
    addEntry,
    updateEntry,
    removeEntry,
    letterLines,
    unletterLines,
    revertEntry,
  }), [journals, entries, addJournal, updateJournal, removeJournal, addEntry, updateEntry, removeEntry, letterLines, unletterLines, revertEntry]);

  return <JournalsContext.Provider value={value}>{children}</JournalsContext.Provider>;
};

export function useJournals() {
  const ctx = useContext(JournalsContext);
  if (!ctx) throw new Error('useJournals must be used within JournalsProvider');
  return ctx;
}
