# TaskFlow

Application web **IA-first** de gestion de tâches d'équipe.
L'utilisateur pilote tous ses projets et tâches par conversation naturelle — pas de formulaire.

> TP Bachelor 2 · Ynov · 2026

---

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| Auth + BDD | Supabase (Postgres + Auth email/password) |
| IA | Ollama Cloud — modèle `qwen2.5:7b` |
| Validation | Zod (schéma discriminatedUnion des intentions) |
| Tests | Vitest |

---

## Prérequis

- Node.js ≥ 18
- Un projet Supabase gratuit sur [supabase.com](https://supabase.com)
- Une clé API Ollama Cloud sur [ollama.com](https://ollama.com)

---

## Installation

```bash
git clone <url-du-repo>
cd taskflow
npm install
```

---

## Configuration

Copiez `.env.example` en `.env.local` et remplissez les valeurs :

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

OLLAMA_BASE_URL=https://api.ollama.com
OLLAMA_API_KEY=votre_cle_ollama
OLLAMA_MODEL=qwen2.5:7b
```

---

## Base de données

Dans l'éditeur SQL de votre projet Supabase, exécutez le fichier :

```
supabase/schema.sql
```

Ce script crée :
- Les tables `projets` et `taches` avec leurs contraintes
- Les politiques RLS (chaque utilisateur ne voit que ses propres données)
- Les triggers de mise à jour automatique de `mis_a_jour_le`
- Les index de performance

---

## Lancement en développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

---

## Tests

```bash
npm test                 # Lance les 9 tests Vitest (sans appel réseau réel)
npm run test:coverage    # Avec rapport de couverture
```

Les tests mockent `global.fetch` — aucune clé API n'est nécessaire pour les faire passer.

---

## Architecture

```
taskflow/
├── app/
│   ├── api/chat/route.ts      # POST : interprète le message, dispatch l'intention
│   ├── (auth)/
│   │   ├── login/page.tsx     # Connexion Supabase Auth
│   │   └── signup/page.tsx    # Inscription
│   ├── dashboard/page.tsx     # App principale : Chat + Dashboard (authentifié)
│   └── page.tsx               # Landing publique → redirect /dashboard si connecté
├── components/
│   ├── Chat.tsx               # Fil de conversation + confirmation actions destructives
│   └── Dashboard.tsx          # Vue projets/tâches en lecture seule + filtres
├── lib/
│   ├── ai/
│   │   ├── interpret.ts       # Appel Ollama Cloud → JSON intention
│   │   └── schema.ts          # Zod discriminatedUnion des 8 intentions
│   ├── actions/intentions.ts  # Dispatch intention → mutation Supabase
│   └── supabase/
│       ├── client.ts          # Client navigateur
│       └── server.ts          # Client serveur (SSR) + service role
├── middleware.ts              # Redirections auth
├── supabase/schema.sql        # DDL + RLS
└── tests/interpret.test.ts    # 9 tests unitaires
```

---

## Intentions disponibles (8)

| Exemple de message | Intention | Action |
|-------------------|-----------|--------|
| `Crée un projet WebApp deadline 30 juin` | `creer_projet` | INSERT projets |
| `Ajoute une tâche Login pour Alice dans WebApp` | `creer_tache` | INSERT taches |
| `Montre les tâches de WebApp` | `lister_taches_projet` | SELECT taches |
| `Qu'est-ce qui est en retard ?` | `lister_en_retard` | SELECT taches filtrées |
| `Marque Login comme terminé` | `changer_statut_tache` | UPDATE taches |
| `Repousse la deadline de WebApp au 15 août` | `modifier_deadline_projet` | UPDATE projets |
| `Supprime le projet WebApp` | `supprimer_projet` | DELETE (avec confirmation) |
| `Décompose la tâche "Créer l'API" en sous-tâches` | `decomposer_tache` | LLM → INSERT N taches |

---

## Sécurité

- **RLS Supabase** : chaque ligne est filtrée par `user_id = auth.uid()` — impossible d'accéder aux données d'un autre utilisateur, même avec la clé publique.
- **Secrets** : `SUPABASE_SERVICE_ROLE_KEY` et `OLLAMA_API_KEY` ne sont jamais exposés au navigateur (préfixe `NEXT_PUBLIC_` absent).
- **Middleware** : toutes les routes protégées redirigent vers `/login` si la session est invalide.
- **Confirmation destructive** : la suppression d'un projet avec des tâches actives demande une confirmation explicite avant d'exécuter le DELETE.

---

## QA

Voir [QA.md](./QA.md) pour la checklist de validation manuelle.

---

## Pilotage agent

Voir [PROMPTS.md](./PROMPTS.md) pour la trace des prompts utilisés avec les agents Gemini CLI et Claude.
