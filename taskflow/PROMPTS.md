# PROMPTS.md — Trace des prompts agents · TaskFlow

> Ce fichier documente les prompts structurés utilisés pour piloter les agents de codage (Gemini CLI + Claude).
> Il montre la démarche IA-first : chaque étape reflète une intention réelle, pas une commande improvisée.

---

## Contexte

**Agent 1 (Gemini CLI)** — a posé les fondations (scaffold, lib AI, composants Chat/Dashboard, API route).
**Agent 2 (Claude / Anthropic)** — a complété les fichiers manquants et la documentation.

---

## Fichier mémoire (GEMINI.md / CLAUDE.md)

Les agents lisent un fichier mémoire au démarrage pour reprendre le contexte sans tout ré-expliquer :

```
Tu travailles sur TaskFlow, une app Next.js IA-first.
Stack : Next.js 16 (App Router), Supabase (auth + Postgres), Ollama Cloud (LLM), Zod, Tailwind.
Architecture : /api/chat → interpret() → dispatchIntention() → Supabase.
8 intentions : creer_projet, creer_tache, lister_taches_projet, lister_en_retard,
  changer_statut_tache, modifier_deadline_projet, supprimer_projet, decomposer_tache.
RLS activé : user_id = auth.uid() sur projets et taches.
```

---

## Prompt 1 — Scaffold initial

**Objectif :** Générer la structure du projet Next.js et les fichiers de base.

```
Crée un projet Next.js 16 avec TypeScript, Tailwind CSS et App Router.
Nom du projet : taskflow.
Génère les fichiers suivants avec leur contenu complet :
- .env.example avec les variables Supabase et Ollama (valeurs vides + commentaires)
- .gitignore adapté Next.js
- supabase/schema.sql : tables projets et taches avec RLS, triggers mis_a_jour_le,
  indexes sur user_id et deadline
- lib/supabase/client.ts et server.ts avec @supabase/ssr
- middleware.ts : redirect /login si non authentifié, sauf routes /, /login, /signup
```

**Résultat :** ✅ Scaffold complet, schema SQL, middleware, clients Supabase.

---

## Prompt 2 — Lib AI (interpret + schema Zod)

**Objectif :** Implémenter la couche d'interprétation des messages utilisateurs.

```
Implémente lib/ai/schema.ts et lib/ai/interpret.ts.

schema.ts : discriminatedUnion Zod avec ces 8 intentions :
  creer_projet, creer_tache, lister_taches_projet, lister_en_retard,
  changer_statut_tache, modifier_deadline_projet, supprimer_projet, decomposer_tache.
Chaque intention a ses params typés (noms en français, dates en YYYY-MM-DD).

interpret.ts : appelle Ollama Cloud via fetch sur /v1/chat/completions.
System prompt structuré qui demande du JSON strict.
Parse la réponse, extrait le JSON même si le modèle ajoute du texte, valide avec Zod.
Renvoie { intention: 'inconnu', params: { message } } si invalide.
Variables d'env : OLLAMA_BASE_URL, OLLAMA_API_KEY, OLLAMA_MODEL.
```

**Résultat :** ✅ Schema Zod complet, interpret() robuste avec extraction JSON par regex.

---

## Prompt 3 — Route /api/chat + dispatch intentions

**Objectif :** Connecter le frontend au LLM et à Supabase.

```
Implémente app/api/chat/route.ts et lib/actions/intentions.ts.

route.ts :
- POST : reçoit { message, confirmAction }
- Vérifie l'auth Supabase (403 si non connecté)
- Cas confirmAction : valide avec Zod et dispatch directement
- Cas normal : appelle interpret(), gère inconnu, dispatch
- Renvoie { text, needsConfirmation? }

intentions.ts :
- dispatchIntention(supabase, userId, action) → IntentionResult
- Résout projet_nom → id via resolveProjetId (ilike insensible casse)
- 8 cas complets avec messages texte enrichis (emojis, markdown bold)
- supprimer_projet : vérifie les tâches actives avant de supprimer,
  renvoie needsConfirmation si count > 0 et confirme !== true
- decomposer_tache : second appel LLM pour générer les sous-tâches,
  insert N tâches préfixées [nom_tache]
```

**Résultat :** ✅ Route complète, dispatch des 8 intentions, confirmation suppression.

---

## Prompt 4 — Composants Chat et Dashboard

**Objectif :** Construire l'interface utilisateur IA-first.

```
Implémente components/Chat.tsx et components/Dashboard.tsx.

Chat.tsx (client) :
- Fil de bulles user/bot avec dangerouslySetInnerHTML + renderMarkdown (bold + br)
- Indicateur de frappe animé (3 dots bounce)
- Textarea avec Entrée pour envoyer, Shift+Entrée pour nouvelle ligne
- État pendingConfirmation : affiche boutons Confirmer/Annuler en rouge
- Callback onDataChange() déclenché après chaque mutation réussie

Dashboard.tsx (client) :
- Supabase query avec jointure taches, ordre par cree_le desc
- Calcul en_retard dynamique (côté client, deadline < today && statut != termine)
- Filtres par statut (tous, a_faire, en_cours, termine, en_retard)
- Cards projet collapsibles, tâches avec badge statut coloré
- Compteur de tâches en retard dans le header

Design : dark (#0a0a0a), Tailwind, font-mono pour les labels.
IDs HTML pour les tests QA : #chat-input, #btn-send, #btn-confirm, #btn-cancel,
  #filter-{statut}, #project-{id}.
```

**Résultat :** ✅ Chat complet avec confirmation, Dashboard avec filtres et temps réel.

---

## Prompt 5 — Pages auth, page principale et tests

**Objectif :** Compléter les pages manquantes et la documentation.

```
Il reste à créer :
1. app/page.tsx : landing page (vérif auth serveur, redirect /dashboard si connecté,
   sinon page publique avec liens login/signup et 3 feature cards)
2. app/dashboard/page.tsx : layout deux colonnes (Chat à gauche, Dashboard à droite),
   header avec email utilisateur et bouton déconnexion, toggle mobile
3. app/(auth)/login/page.tsx : formulaire email/password Supabase Auth, dark design
4. app/(auth)/signup/page.tsx : signup avec confirmation mot de passe, gestion email de vérification
5. tests/interpret.test.ts : 9 tests Vitest (1 par intention + inconnu + JSON invalide),
   mock global.fetch, pas de vrai appel réseau
6. vitest.config.ts avec alias @ et environment node
7. Ajouter "test": "vitest run" dans package.json
8. QA.md : checklist manuelle par cas d'usage
9. PROMPTS.md : ce fichier
10. README.md : guide complet setup + lancement local
```

**Résultat :** ✅ Tous les fichiers créés, projet complet et lançable.

---

## Observations et itérations notables

**Reformulation nécessaire :** Le system prompt d'`interpret.ts` a été affiné pour forcer le JSON strict — la première version laissait le modèle ajouter du texte avant le JSON. La regex `/\{[\s\S]*\}/` a été ajoutée pour extraire le JSON même dans ce cas.

**Sécurité :** RLS Supabase activé dès le début, les clés service_role ne sont jamais exportées vers le navigateur. Le middleware bloque les routes protégées côté serveur.

**Confirmation destructive :** La suppression de projet avec tâches actives retourne un `needsConfirmation` au lieu d'exécuter directement — choix de conception pour éviter les suppressions accidentelles.

**Mock tests :** Les tests Vitest mockent `global.fetch` pour isoler la logique de parsing/validation Zod sans dépendre d'une vraie clé Ollama.

---

*Groupe : [à remplir] · Projet : TaskFlow · Bachelor 2 · Ynov · 2026-05-27*
