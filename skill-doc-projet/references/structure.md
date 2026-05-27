# Catalogue des 12 sections · convention doc_projet

Ce catalogue est la source de vérité du contenu attendu dans chaque section. Pour une section donnée, lire l'entrée correspondante avant de rédiger ou modifier.

## Vue d'ensemble

| # | Slug canonique | Titre FR | Réponse à |
|---|---|---|---|
| 01 | `product-brief` | Produit | Quel produit, pour qui, pourquoi ? |
| 02 | `mvp-scope` | Périmètre v1 | Qu'est-ce qui rentre et qu'est-ce qui sort de la v1 ? |
| 03 | `domain-model` | Modèle métier | Quelles entités, quelles relations, quel vocabulaire ? |
| 04 | `architecture` | Architecture | Comment c'est structuré techniquement ? |
| 05 | `security` | Sécurité | Qui peut faire quoi, quels risques, quelle conformité ? |
| 06 | `roadmap` | Roadmap | Quand quoi, dans quel ordre, avec quelles dépendances ? |
| 07 | `epics-user-stories` | Epics & User Stories | Comment découpe-t-on le travail en livrables ? |
| 08 | `design-system` | Design System | Quelle identité visuelle, quels composants, quels tokens ? |
| 09 | `test-strategy` | Test Strategy | Comment on teste, à quel niveau, avec quels outils ? |
| 10 | `coding-guidelines` | Coding Guidelines | Quelles conventions de code, quels anti-patterns ? |
| 11 | `infrastructure-cicd` | Infrastructure & CI/CD | Où ça tourne, comment c'est déployé, comment on observe ? |
| 12 | `wireframes` | Wireframes | À quoi ressemblent les écrans v1 ? |

---

## 01 · Produit

**Périmètre frontmatter** : "Vision, utilisateurs, proposition de valeur, modèle économique"

**Plan-type** :
1. Vision (avec une phrase tagline en blockquote, puis description)
2. Problème (côté hero user, côté secondaire)
3. Utilisateurs (hero / secondaire / tertiaire : un H3 par persona, avec H4 "Ce que fait X dans la plateforme" en liste)
4. Proposition de valeur
5. Différenciation (table comparative concurrents)
6. Modèle économique
7. Langues / marchés

## 02 · Périmètre v1 (mvp-scope)

**Périmètre frontmatter** : "Sous-ensemble du cahier des charges retenu pour la v1, hors-scope explicite"

**Plan-type** :
1. Critères de cadrage v1 (qu'est-ce qu'on inclut et pourquoi)
2. Périmètre fonctionnel inclus (table : domaine / fonctionnalité / statut)
3. Hors-scope explicite (table avec justification)
4. Hypothèses et dépendances externes
5. Critères de sortie v1 (definition of done produit)

## 03 · Modèle métier (domain-model)

**Périmètre frontmatter** : "Entités, relations, cycles de vie, glossaire"

**Plan-type** :
1. Vue d'ensemble (diagramme conceptuel ou table des entités)
2. Entités principales (un H3 par entité avec : description, champs clés, contraintes, cycle de vie)
3. Relations (table source / cible / cardinalité / sémantique)
4. Cycles de vie / états (FSM si pertinent)
5. Glossaire (table terme / définition)

## 04 · Architecture

**Périmètre frontmatter** : "Stack, frontière de confiance, composants frontend, structure backend, pipeline IA, i18n, build & deploy"

**Plan-type** :
1. Stack technique (table couche / techno / version / justification)
2. Vue d'ensemble (schéma logique des composants)
3. Frontend (structure, routing, état, composants clés)
4. Backend (services, API, base de données, RLS si Supabase)
5. Pipeline IA / intégrations externes (si applicable)
6. i18n et localisation
7. Build, packaging, déploiement

## 05 · Sécurité

**Périmètre frontmatter** : "Modèle d'autorisation, RGPD baseline, threat model, règles PII / IA / secrets"

**Plan-type** :
1. Modèle d'autorisation (couches : auth / RLS / app / UI ; table)
2. Gestion des secrets et credentials
3. PII et données sensibles (inventaire, localisation, accès, durée de rétention)
4. RGPD baseline (consentement, droits utilisateurs, DPO, sous-traitants)
5. Threat model (table actif / menace / contrôle / résiduel)
6. Audit, logs, alerting sécurité
7. Règles spécifiques IA (prompt injection, leakage, modération)

## 06 · Roadmap

**Périmètre frontmatter** : "Phasage v1, chantiers, séquencement, jalons, dépendances"

**Plan-type** :
1. Vue d'ensemble (phases avec dates indicatives)
2. Chantiers (un H3 par chantier : objectif, livrables, dépendances, statut)
3. Séquencement et critical path
4. Jalons clés (table date / jalon / critère de succès)
5. Risques et mitigation

## 07 · Epics & User Stories

**Périmètre frontmatter** : "Décomposition du périmètre v1 en N epics et M user stories d'implémentation, avec critères d'acceptation et mapping aux chantiers"


**Plan-type** :
1. Méthodologie (format US, INVEST, definition of ready/done)
2. Vue d'ensemble (table des epics avec compte de stories)
3. Une section par epic (H2) :
   - Objectif et valeur
   - Liste des user stories (H3 ou table) avec : ID, en tant que, je veux, afin de, critères d'acceptation, complexité estimée, mapping chantier
4. Mapping epic vers chantier roadmap (table)

## 08 · Design System

**Périmètre frontmatter** : "Identité visuelle, tokens, typographies, composants UI primitives, breakpoints, responsive, règles transverses"

**Plan-type** :
1. Identité visuelle (intention, mood, références)
2. Palette couleurs (table token / hex / usage / WCAG)
3. Typographies (familles, tailles, line-heights, usage)
4. Spacing, radii, ombres
5. Iconographie
6. Composants primitives (bouton, input, card, modal, etc. : un H3 par composant avec variantes et états)
7. Breakpoints et grilles responsive
8. Règles transverses (densité, espacement, motion)

## 09 · Test Strategy

**Périmètre frontmatter** : "Pyramide de tests, tests RLS, E2E, sécurité, outillage, CI & gates, couverture cible"

**Plan-type** :
1. Pyramide de tests (unitaire / intégration / E2E avec ratios)
2. Tests par couche (back, front, RLS si Supabase, contrats API)
3. Tests E2E (parcours critiques, outillage)
4. Tests sécurité (linters, dependency scan, pen test)
5. Tests de performance (si pertinent)
6. Outillage et CI gates
7. Couverture cible et metrics

## 10 · Coding Guidelines

**Périmètre frontmatter** : "Conventions TypeScript, React, Tailwind, nommage, Git, anti-patterns"

**Plan-type** :
1. Stack et versions (rappel)
2. Conventions de nommage (fichiers, dossiers, variables, composants, hooks)
3. TypeScript (strict, types vs interfaces, génériques, anti-patterns)
4. React (composants, hooks, état, props, rendering)
5. Styling (Tailwind, classes utilitaires, composants, anti-patterns)
6. Git workflow (branches, commits conventional, PR)
7. Linting et formatting (eslint, prettier configs)
8. Anti-patterns (table avec exemples ❌ / ✅)

## 11 · Infrastructure & CI/CD

**Périmètre frontmatter** : "Topologie, hosting, environnements, secrets, pipeline CI/CD, backups & DR, observabilité"

**Plan-type** :
1. Topologie (schéma des environnements et flux)
2. Hosting (provider, régions, services managés)
3. Environnements (dev / staging / prod : URLs, données, accès)
4. Gestion des secrets (provider, rotation, accès)
5. Pipeline CI/CD (étapes, gates, déploiement)
6. Backups, disaster recovery, RPO/RTO
7. Observabilité (logs, metrics, alerting, dashboards)

## 12 · Wireframes

**Périmètre frontmatter** : "Wireframes mobile + desktop des N écrans v1, rendus avec les tokens du Design System"

**Plan-type** :
- Un H2 par écran (avec nom court + ID), chacun contenant :
  - Description du contexte d'usage
  - Wireframe mobile (rendu inline en HTML/CSS avec les tokens du DS)
  - Wireframe desktop (rendu inline)
  - Notes d'interaction (états, transitions, comportements)

Note : les wireframes sont rendus directement en HTML/CSS dans la page (pas d'image externe), pour rester autonomes et profiter des tokens du Design System déjà définis dans `08-design-system.html`.

---

## Notes transverses

- **Toujours** commencer chaque section par un paragraphe d'introduction qui résume le contenu et précise le périmètre.
- **Toujours** numéroter les H2 avec `<span class="h2-num">N.</span>Titre`.
- **Privilégier** les tables pour structurer les listes denses (entités, mappings, comparatifs).
- **Utiliser** des `<blockquote>` pour les citations marquantes (vision, principes).
- **Garder** le contenu en français. Les noms de variables, fichiers, libs restent en anglais (norme).
