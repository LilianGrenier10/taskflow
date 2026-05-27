# QA.md — TaskFlow · Checklist de validation manuelle

> Passer chaque cas avant de rendre le projet. Cocher ✅ ou noter ❌ + la cause.

---

## Prérequis

- `npm run dev` lancé sur `localhost:3000`
- Supabase schema SQL exécuté (voir `supabase/schema.sql`)
- Fichier `.env` rempli avec les clés Supabase et Ollama

---

## 0. Auth

| # | Cas de test | Attendu | Résultat |
|---|-------------|---------|----------|
| A1 | Aller sur `/` sans être connecté | Page landing avec liens Login / Signup | |
| A2 | Aller sur `/dashboard` sans être connecté | Redirigé vers `/login` | |
| A3 | Signup avec email + mot de passe valides | Compte créé, redirigé vers `/dashboard` (ou email de confirmation) | |
| A4 | Login avec les identifiants créés | Redirigé vers `/dashboard`, email affiché dans le header | |
| A5 | Cliquer « Déconnexion » | Redirigé vers `/login`, session terminée | |
| A6 | Signup avec mot de passe < 6 caractères | Message d'erreur affiché | |
| A7 | Login avec mauvais mot de passe | Message « Email ou mot de passe incorrect » | |

---

## 1. creer_projet

| # | Message de test | Attendu |  Résultat |
|---|----------------|---------|-----------|
| P1 | `Crée un projet WebApp deadline 30 juin 2026` | Réponse ✅ avec nom et deadline, projet visible dans le dashboard | |
| P2 | `Nouveau projet "Backend API"` | Projet créé sans deadline | |
| P3 | `crée projet` (sans nom) | Message d'erreur ou inconnu | |

---

## 2. creer_tache

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| T1 | `Ajoute une tâche Login pour Alice dans WebApp` | Tâche créée, assignée à Alice, visible dans WebApp | |
| T2 | `Ajoute la tâche "Intégration paiement" deadline 15 juillet dans Backend API` | Tâche avec deadline créée | |
| T3 | `Ajoute une tâche dans un projet inexistant` | Message ❌ projet introuvable | |

---

## 3. lister_taches_projet

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| L1 | `Montre les tâches du projet WebApp` | Liste des tâches avec statut, assignee, deadline | |
| L2 | `Liste les tâches de "Projet Inexistant"` | Message ❌ projet introuvable | |
| L3 | `Quelles sont les tâches de Backend API ?` | Tâches listées avec icônes de statut | |

---

## 4. lister_en_retard

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| R1 | `Qu'est-ce qui est en retard ?` | Liste des tâches dont deadline < aujourd'hui et statut ≠ terminé | |
| R2 | `Y a-t-il des tâches en retard ?` | Même résultat (reformulation) | |
| R3 | (avec aucune tâche en retard) | `🎉 Aucune tâche en retard !` | |

---

## 5. changer_statut_tache

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| S1 | `Marque Login comme terminé` | Tâche mise à jour, ✅ dans le dashboard | |
| S2 | `Passe "Intégration paiement" en cours` | Statut → en_cours | |
| S3 | `Marque une tâche inexistante comme terminée` | Message ❌ tâche introuvable | |

---

## 6. modifier_deadline_projet

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| D1 | `Repousse la deadline de WebApp au 31 août` | Deadline mise à jour dans le dashboard | |
| D2 | `Deadline Backend API = 2026-09-01` | Même résultat avec format ISO | |

---

## 7. supprimer_projet

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| X1 | `Supprime le projet WebApp` (avec tâches actives) | Demande de confirmation affichée | |
| X2 | Cliquer « Confirmer » sur la demande de confirmation | Projet et tâches supprimés | |
| X3 | Cliquer « Annuler » sur la demande de confirmation | Action annulée, projet toujours présent | |
| X4 | `Supprime un projet inexistant` | Message ❌ introuvable | |

---

## 8. decomposer_tache

| # | Message de test | Attendu | Résultat |
|---|----------------|---------|----------|
| G1 | `Décompose la tâche "Créer l'API" en sous-tâches dans WebApp` | 3–5 sous-tâches créées et listées dans la réponse | |
| G2 | (vérification en base) | Sous-tâches visibles dans le dashboard | |

---

## 9. Dashboard (lecture seule)

| # | Cas | Attendu | Résultat |
|---|-----|---------|----------|
| V1 | Projets affichés après création via chat | ✅ | |
| V2 | Filtre « En retard » sur le dashboard | Seules les tâches en retard | |
| V3 | Filtre « Terminé » | Seules les tâches terminées | |
| V4 | Clic sur un projet → collapse/expand | Tâches visibles ou masquées | |
| V5 | Compteur « X en retard » dans le header | Correct | |

---

## 10. Tests automatisés

```bash
npm test
```

| # | Test | Attendu | Résultat |
|---|------|---------|----------|
| U1 | `creer_projet` | Pass | |
| U2 | `creer_tache` | Pass | |
| U3 | `lister_taches_projet` | Pass | |
| U4 | `lister_en_retard` | Pass | |
| U5 | `changer_statut_tache` | Pass | |
| U6 | `modifier_deadline_projet` | Pass | |
| U7 | `supprimer_projet` | Pass | |
| U8 | `decomposer_tache` | Pass | |
| U9 | intention inconnue | Pass | |

---

*Dernière mise à jour : 2026-05-27*
