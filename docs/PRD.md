# PRD – Application de Gestion Comptable OHADA pour TPE (ComptaSaaS)

## 1. Vision & Objectifs
- Offrir une application simple, fiable et conforme au SYSCOHADA pour les TPE/PME au Cameroun.
- Automatiser la saisie, la production des états comptables et des déclarations fiscales courantes (TVA, DSF) avec des contrôles de conformité intégrés.
- Réduire le temps de tenue comptable et limiter les erreurs par des validations temps réel et des modèles d’écritures.

## 2. Cible & Personae
- TPE/PME de 1–50 employés, commerçants, prestataires de services.
- Cabinets comptables accompagnant plusieurs TPE.
- Entrepreneurs individuels (freelancers) souhaitant une facturation et un suivi simplifiés.

## 3. Conformité & Contraintes Réglementaires
- Référentiel: SYSCOHADA révisé (2017), obligatoire pour DSF depuis 2019.
- Plan comptable OHADA – classes 1 à 8 à couvrir:
  - 1 Capitaux, 2 Immobilisations, 3 Stocks, 4 Tiers, 5 Trésorerie, 6 Charges, 7 Produits, 8 Résultats.
- États financiers obligatoires: Bilan, Compte de résultat, Flux de trésorerie (selon taille), États annexes.
- Fiscalité Cameroun:
  - Régimes: Impôt Libératoire (<10M FCFA), Simplifié (10–50M FCFA), Réel (>50M FCFA).
  - Déclarations: TVA mensuelle (18%, échéance J+15), IRPP/IS selon régime, Patente annuelle, DSF.
- Traçabilité/Audit: journalisation des actions, horodatage, versionnement des écritures, piste d’audit.
- Protection des données (RGPD-like): chiffrement, consentements, droit à l’oubli.

## 4. Portée Fonctionnelle (MVP → +)
### 4.1 Saisie Comptable (MVP)
- Journal de saisie avec double-partie obligatoire (débit = crédit).
- Validation OHADA en temps réel (format des numéros, classes autorisées par type d’écriture, montants > 0).
- Modèles d’écritures fréquentes (salaire, loyers, ventes, achats, banque, caisse).
- Import CSV/Excel d’écritures en lot, avec prévalidation.

### 4.2 États Comptables (MVP)
- Bilan et Compte de Résultat générés automatiquement par période.
- Balance générale, Grand livre, Journaux auxiliaires (ventes, achats, banque, caisse).
- Export PDF/Excel ; filtres par période, compte, tiers.

### 4.3 Gestion Commerciale (Phase 2)
- Facturation conforme (mentions légales, TVA) + devis → facture.
- Tiers (clients/fournisseurs) et suivi des paiements.
- Stock (FIFO/LIFO) optionnel selon activité.

### 4.4 Déclarations Fiscales (Phase 3)
- TVA: calcul, génération de déclaration mensuelle, échéances/alertes.
- DSF: préremplissage à partir des balances/états ; export aux formats requis.

### 4.5 Hors Ligne & Synchronisation (Phase 4)
- Mode offline pour saisies urgentes (Service Worker, IndexedDB).
- File d’attente et synchronisation différée ; résolution de conflits.

## 5. Exigences Non Fonctionnelles
- Sécurité: MFA optionnel, rôles (admin, comptable, saisie), sessions sécurisées.
- Performance: temps de chargement < 2s sur connexions courantes ; génération d’états < 5s pour 100k écritures.
- Disponibilité: 99.5%+ cible.
- Observabilité: logs structurés, métriques d’usage, alertes d’erreur.
- Accessibilité: respect des bonnes pratiques (contrastes, navigation clavier).

## 6. Modèle de Données (conceptuel)
- Entreprise: id, nom, secteur, régime fiscal, NIU (numéro contribuable), adresse, devise, période fiscale.
- CompteComptable: numero (1–4 chiffres, 1..8xxx), libelle, classe (1..8), sousClasse, type (debit|credit), actif? (bool), parent? (pour hiérarchie).
- EcritureComptable: id, date, piece, libelle, lignes[EcritureLigne].
- EcritureLigne: id, montant, sens (debit|credit), compteNumero, tiersId?.
- Tiers: id, type (client|fournisseur), nom, RCCM/NIU?, contact.
- Facture: id, numero, clientId, date, échéance, lignes[FactureLigne], tva%, état (brouillon, envoyée, payée), pièces.
- Paiement: id, factureId, date, montant, mode, référence.
- Paramètres fiscaux: régimes, taux TVA, seuils.

Validation clés:
- Numero compte OHADA: ^[1-8]\d{0,3}$.
- Double-partie: somme(debits) == somme(credits) par écriture.
- Montants > 0 ; date dans période ouverte.

## 7. UX/UI Principes
- Dashboard: KPIs (CA, charges, résultat), alertes échéances (TVA, DSF), raccourcis (saisie, états).
- Saisie rapide au clavier: autocomplétion comptes/libellés ; historique récent.
- Rapports: filtres avancés, exports PDF/Excel, comparatifs N vs N-1 ; impression conforme.

## 8. Architecture Cible & Chemin de Migration
### 8.1 État Actuel
- Front: React + Vite + TypeScript dans `src/`.
- UI: Radix UI, Tailwind ; Form: React Hook Form + Zod ; Supabase (auth/storage/types script présent).

### 8.2 Cible Recommandée (si besoin SSR/SEO et auth serveur)
- Front: Next.js 14 (App Router) + TypeScript.
- UI: shadcn/ui (compatible Radix) + Tailwind.
- État: Zustand ou Server Actions + React Query au besoin.
- Backend: PostgreSQL + Prisma ; Auth: NextAuth.js (ou Supabase Auth si conservé).
- Déploiement: Vercel (ou VPS) ; stockage fichiers: Supabase Storage/S3.

### 8.3 Stratégie de Migration
Option A – Continuer en Vite (rapide)
- Conserver Supabase (auth/db) et ajouter Prisma-like côté Edge si nécessaire via Supabase.
- Implémenter modules MVP en SPA, protéger routes, générer rapports côté client/Edge.

Option B – Migrer vers Next.js (évolutif)
- Sprint 0: créer squelette Next.js + design system commun.
- Portage progressif des pages/ composants depuis `src/`.
- Introduire Prisma + schéma Postgres ; NextAuth ; API route handlers.

Choix dépendra du besoin SSR/SEO, complexité contrôle accès serveur, et préférences d’hébergement.

## 9. Intégrations
- Paiements: Stripe/PayPal pour règlements des factures (phase 2+).
- Import: Excel/CSV ; Export: PDF/Excel, fichiers DSF.
- Banque: agrégateurs (si disponibles) pour rapprochement bancaire (phase 3/4).

## 10. Mesures de Succès
- Temps moyen de production d’un Bilan/CR < 10 minutes depuis données brutes.
- Réduction des erreurs de saisie (>50%) par validations.
- Adoption: 50+ entreprises actives dans 3 mois après MVP.
- Délai de génération de la déclaration TVA < 2 minutes.

## 11. Risques & Mitigations
- Complexité réglementaire OHADA: valider plan et états avec un expert comptable local ; tests d’acceptation.
- Données sensibles: chiffrement at-rest et in-transit ; sauvegardes régulières ; contrôle d’accès strict.
- Hors ligne: complexité de sync/conflicts → périmètre maîtrisé, tests e2e.

## 12. Roadmap Résumée (voir ROADMAP.md pour détails)
- Phase 1 (MVP, 2–3 mois): saisie, plan comptable OHADA, Bilan/CR/Balance/Grand livre, auth, exports de base.
- Phase 2 (2 mois): facturation, tiers, journaux avancés, suivi paiements.
- Phase 3 (1–2 mois): TVA mensuelle, DSF export, alertes échéances.
- Phase 4 (1 mois): mode hors ligne, import/export Excel enrichi, dashboards avancés.

## 13. Annexes (extraits)
- Classes OHADA: 1 Capitaux; 2 Immobilisations; 3 Stocks; 4 Tiers; 5 Trésorerie; 6 Charges; 7 Produits; 8 Résultats.
- Règles de validation de base:
  - `validateCompteOHADA(numero) => /^[1-8]\d{0,3}$/`.
  - Écriture équilibrée: somme lignes débit = somme lignes crédit.
  - Période ouverte et montants positifs.
