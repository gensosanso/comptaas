# Roadmap – ComptaSaaS (OHADA TPE – Cameroun)

Cette roadmap décline la PRD en phases, épics, sprints et livrables, avec critères d’acceptation et jalons. Elle est pensée pour un démarrage en SPA (Vite+React) avec option de migration Next.js si nécessaire.

## Phases et Jalons

- Phase 1 – MVP (2–3 mois)
  - Saisie comptable double-partie, plan comptable OHADA intégré
  - États: Bilan, Compte de Résultat, Balance, Grand Livre, Journaux de base
  - Auth simple (rôles minimaux), exports PDF/Excel
  - Jalons: M1.0 (saisie + validations), M1.1 (rapports), M1.2 (exports)

- Phase 2 – Gestion commerciale (2 mois)
  - Facturation conforme, gestion clients/fournisseurs, suivi paiements
  - Journaux auxiliaires avancés, filtres étendus
  - Jalons: M2.0 (facturation), M2.1 (tiers + paiements)

- Phase 3 – Fiscalité (1–2 mois)
  - TVA mensuelle (calcul + déclaration), DSF export, alertes d’échéances
  - Jalons: M3.0 (TVA), M3.1 (DSF + alertes)

- Phase 4 – Optimisations (1 mois)
  - Mode hors ligne, import/export Excel enrichi, dashboards avancés
  - Jalons: M4.0 (offline), M4.1 (dashboards)

## Architecture & Migration

- Option A (recommandé court terme): rester en Vite+React, Supabase (auth/storage), Postgres managé
  - Pro: vélocité, moins de migration, architecture simple
  - Con: logique serveur limitée; penser aux Edge Functions si besoin
- Option B (évolutif): migrer vers Next.js 14 (App Router), Prisma, NextAuth
  - Sprint 0: squelette Next, design system commun (shadcn/ui + Tailwind)
  - Portage progressif des vues critiques (saisie, états)

Décision: valider à la fin de M1.2 selon besoins SSR, SEO, contrôle d’accès serveur.

## Épics et Sprints (Phase 1)

### Epic 1: Plan Comptable & Validations
- Sprint 1 (2 semaines)
  - Import/seed du plan OHADA (classes 1–8, hiérarchie)
  - Validation numéro compte: /^[1-8]\d{0,3}$/
  - Typage comptes (débit/crédit, actif/passif)
  - UI de recherche/autocomplétion de comptes
- Critères d’acceptation
  - Le plan est consultable/filtrable par classe/sous-classe
  - Toute saisie rejette un compte non conforme

### Epic 2: Saisie Comptable Double-Partie
- Sprint 2 (2 semaines)
  - Formulaire d’écriture (en-tête + lignes)
  - Équilibrage: somme débits = somme crédits
  - Modèles d’écritures fréquentes
  - Historique des dernières écritures
- Critères d’acceptation
  - Impossible d’enregistrer si non équilibrée
  - Enregistrement < 2s, raccourcis clavier supportés

### Epic 3: États Comptables de Base
- Sprint 3 (2 semaines)
  - Balance générale, Grand Livre, Journaux (ventes/achats/banque/caisse)
  - Bilan & Compte de Résultat (par période)
  - Exports PDF/Excel
- Critères d’acceptation
  - Résultats cohérents avec jeux de données tests
  - Exportables et imprimables dans un format propre

### Epic 4: Auth & Rôles minimaux
- Sprint 4 (1 semaine)
  - Auth (email/password ou Supabase Auth), rôles: admin, comptable, saisie
  - Piste d’audit minimale (création/modif/suppression d’écritures)
- Critères d’acceptation
  - Accès restreint par rôle aux écrans critiques
  - Journal d’audit exportable (CSV)

## Épics et Sprints (Phase 2)

### Epic 5: Facturation & Tiers
- Sprint 5 (2 semaines)
  - Tiers (clients, fournisseurs) CRUD
  - Devis → Facture (mentions légales, TVA)
  - Numérotation factures, statut (brouillon/envoyée/payée)
- Critères d’acceptation
  - Génération PDF facture conforme (logo, mentions, TVA)

### Epic 6: Paiements & Rapprochement simple
- Sprint 6 (2 semaines)
  - Enregistrement paiements (espèces, virement, mobile money)
  - Lien facture-paiement, restes à payer
  - Journaux auxiliaires avancés, filtres par tiers/période
- Critères d’acceptation
  - Soldes clients/fournisseurs corrects et traçables

## Épics et Sprints (Phase 3)

### Epic 7: TVA Mensuelle
- Sprint 7 (1 semaine)
  - Détermination TVA collectée/déductible par période
  - Génération déclaration (formulaire), export PDF/Excel
  - Alertes échéance (J+15), rappels
- Critères d’acceptation
  - Concordance avec données de test et taux 18%

### Epic 8: DSF & Export Réglementaire
- Sprint 8 (1 semaine)
  - Préremplissage DSF via états
  - Export aux formats requis
- Critères d’acceptation
  - Validé par un expert-comptable (recette)

## Épics et Sprints (Phase 4)

### Epic 9: Offline & Synchronisation
- Sprint 9 (1 semaine)
  - Service Worker, IndexedDB pour cache/saisie offline
  - Queue d’envoi, résolution simple des conflits
- Critères d’acceptation
  - Saisie possible sans réseau, sync en retour automatique

### Epic 10: Dashboards Avancés
- Sprint 10 (1 semaine)
  - KPIs: CA, charges, résultat, flux trésorerie basique
  - Graphiques d’évolution et comparatifs N/N-1
- Critères d’acceptation
  - Temps de calcul < 3s avec dataset moyen

## Dépendances & Données de Référence
- Plan comptable OHADA validé par expert
- Paramètres fiscaux Cameroun (taux TVA, seuils régimes)
- Jeux de données anonymisés pour tests d’intégration

## Qualité, Tests, CI/CD
- Unitaires: validation comptes, équilibrage écritures, agrégations
- Intégration: génération états (snapshot), exports
- E2E: flux saisie→états→déclarations (Playwright/Cypress)
- CI: lint, tests, build, rapports de couverture

## Sécurité & Conformité
- MFA optionnel, RBAC (admin/comptable/saisie)
- Chiffrement en transit (TLS) et at-rest (DB chiffrée si possible)
- Journalisation actions sensibles (audit trail)
- Politique de sauvegarde/restauration

## Suivi & KPI
- Adoption: comptes entreprises actives, MAU/DAU
- Efficacité: temps de génération Bilan/CR, taux d’erreur de saisie
- Fiabilité: temps de réponse, taux d’échec exports, uptime

## Prochaines Étapes
1) Valider PRD et Roadmap avec un expert-comptable OHADA
2) Choisir Option A ou B (migration) à la fin de M1.2
3) Démarrer Sprint 1 (seed plan, validations, UI comptes)
