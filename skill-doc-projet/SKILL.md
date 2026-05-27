---
name: doc_projet
description: Crée ou met à jour la documentation projet de Pierre : spécification d'architecture multi-fichiers en HTML autonome (structure 12 sections + decisions/ + index.html), suivant la convention de Pensaga, Touquand, Kylii FEC et Moha. Déclencher quand Pierre dit "doc projet", "doc Pensaga", "doc Touquand", "doc Kylii", "doc Moha", "doc {projet}", "spec d'archi", "spécification d'architecture", "scaffolde la doc", "crée la doc du projet", "ajoute une section", "nouveau ADR", "mets à jour la spec", "complète la doc", "lance la doc", "prépare le squelette", "monte la conception", ou toute demande touchant les dossiers de doc projet (Documentations/{Projet}/ ou Projects/{Projet}/docs/). La skill adapte la charte graphique au projet en lisant son index.html. NE PAS déclencher pour Pilily Portail (hors-périmètre). Si un projet utilise déjà une convention concurrente (.md notamment), la skill s'arrête et demande à Pierre avant d'écrire.
---

# doc_projet · Documentation projet selon la convention Pierre

Cette skill maintient la cohérence de la documentation projet de Pierre. Elle couvre deux scénarios principaux :

1. **Créer un nouveau projet** : scaffolder l'arborescence complète (12 sections + index + decisions + assets) avec une charte graphique cohérente.
2. **Maintenir un projet existant** : ajouter ou modifier une section, un ADR, des wireframes, en respectant la charte du projet et la structure établie.

## Périmètre

**Inclus** : la doc projet de Pierre, qui peut vivre à deux emplacements selon le projet :

| Emplacement | Projets concernés | Convention |
|---|---|---|
| `/Users/pierrelefebvre/Documents/Claude/Projects/Documentations/{Projet}/` | Pensaga, Touquand, Kylii FEC | Doc séparée du repo code |
| `/Users/pierrelefebvre/Documents/Claude/Projects/{Projet}/docs/` | Moha | Doc dans le repo code |

Le format reste identique dans les deux cas : HTML autonome 12-sections + `decisions/` + `index.html`.

**Exclu** : `Pilily Portail/` (explicitement hors-périmètre selon Pierre). Ne pas appliquer cette skill ni proposer ses templates dans ce dossier.

**Projets de référence** :
- **Pensaga** : le plus complet, étalon principal (charte dark + gold).
- **Touquand** : bi-thème light/dark, charte coral.
- **Kylii FEC** : dark navy, charte teal.
- **Moha** : light, charte crème + navy + doré + lavande, sidebar dark navy.

## Détection de convention concurrente : RÈGLE CRITIQUE

Avant TOUTE écriture sur un projet existant, vérifier le format des fichiers déjà présents dans le dossier cible :

1. **Lister** les fichiers du dossier (`ls` ou Glob).
2. **Compter** les `.html` vs les `.md` vs autres formats.
3. **Décider** :
   - **Majorité `.html`** → continuer normalement, c'est un projet de la convention.
   - **Majorité `.md` ou autre format** → **STOP**. Ne JAMAIS écrire un seul fichier dans la convention concurrente. Demander explicitement à Pierre :
     ```
     Le projet {Projet} contient déjà N fichiers Markdown dans une convention différente
     ({lister les noms typiques observés}). Ma convention est HTML autonome 12-sections.
     Quel est le bon mouvement :
     (a) migrer ce projet vers HTML (je scaffolde + mappe le contenu existant)
     (b) garder en Markdown et je m'arrête (la skill ne s'applique pas ici)
     (c) autre : précise
     ```
   - **Dossier vide ou inexistant** → c'est un nouveau projet, suivre le workflow "nouveau projet".
   - **Mixte** → demander précision avant d'agir.

Pourquoi : sur Moha, la skill a écrit du Markdown silencieusement parce que les fichiers existants étaient en `.md`. C'est un bug : la convention n'est PAS de s'adapter au format trouvé, c'est d'imposer le HTML autonome 12-sections. Si l'utilisateur veut autre chose, il doit le dire explicitement.

## Référence : où trouver quoi

Avant d'écrire ou de modifier, consulter ces ressources bundled :

- `references/structure.md` : catalogue exact des 12 sections (slug, titre FR, contenu attendu, plan-type)
- `references/chrome.md` : anatomie HTML commune : tokens CSS, sidebar, frontmatter, h1/h2 numérotation, tables, footer, responsive, breakpoints, fonts
- `references/adr.md` : pattern Architecture Decision Records (`decisions/`, append-only, format figé)
- `assets/index-template.html` : template du landing page, neutre (placeholders à remplacer)
- `assets/section-template.html` : template d'une page de section, neutre
- `assets/adr-template.html` : template d'un ADR

## Workflow : projet existant

1. **Localiser le projet**. Chercher dans les deux emplacements possibles :
   - `/Users/pierrelefebvre/Documents/Claude/Projects/Documentations/{Projet}/`
   - `/Users/pierrelefebvre/Documents/Claude/Projects/{Projet}/docs/`

   Si introuvable, demander à Pierre où se trouve le projet ou s'il s'agit d'un nouveau.

2. **Détection de convention concurrente** (cf. section dédiée plus haut). Si le dossier contient majoritairement du Markdown ou un format autre que HTML 12-sections, S'ARRÊTER et demander.

3. **Extraire la charte graphique** en lisant le bloc `:root { ... }` de `index.html` du projet. Récupérer :
   - Toutes les variables CSS de couleurs (background, surfaces, borders, text, brand, accents, semantic).
   - Les variables de typographie (`--font`, `--font-mono`, `--serif`, `--sans` selon le projet).
   - Les imports Google Fonts si présents.
   - `--sidebar-w` et `--content-max`.

   Cette charte doit être **recopiée à l'identique** dans tout nouveau fichier généré pour ce projet. Ne jamais inventer de nouvelles couleurs ou substituer les fonts.

3. **Lire la nav existante** dans le `<aside class="sidebar">` d'un fichier déjà rédigé pour conserver :
   - Les libellés FR exacts (ex: "Périmètre v1", pas "Scope v1").
   - L'ordre et la numérotation des liens.
   - Les sections additionnelles ("Références", "Cahier des charges", etc.).

4. **Lire un fichier section voisin** déjà rédigé pour caler le ton, le niveau de détail, le pattern de TOC interne, l'usage des blockquotes/admonitions s'il y en a.

5. **Avant toute modification majeure** d'un fichier existant : créer un backup `.bak` (`{file}.html.bak`). Vu en pratique sur Kylii FEC.

6. **Garder la nav synchrone** : si on ajoute un nouveau fichier (rare, car l'arbo des 12 est stable), il faut mettre à jour la sidebar de TOUS les autres fichiers, incluant `index.html` et `decisions/index.html`.

7. **Mettre à jour le frontmatter** : la date "Dernière mise à jour" passe à la date du jour (format ISO `YYYY-MM-DD`), et bumper la version mineure si modification substantielle.

## Workflow : nouveau projet

1. **Demander à Pierre** :
   - Nom human-readable du projet (ex: "Tagora", "Mon Nouveau Truc"). Le dossier portera ce nom tel quel (espaces autorisés).
   - **Emplacement souhaité** :
     - `/Documentations/{Projet}/` : doc séparée du repo code (cas Pensaga, Touquand, Kylii FEC).
     - `/Projects/{Projet}/docs/` : doc dans le repo code (cas Moha).
   - S'il a un logo : path vers le fichier (sera copié dans `assets/`). Sinon, placeholder.
   - Charte graphique. Cinq pistes :
     - **"Comme Pensaga"** → dark fond `#0a0e14`, accent or `#d4af37`, Cormorant Garamond + Inter
     - **"Comme Touquand"** → bi-thème light/dark toggle, coral `#FF6B57` + jaune `#FFD23F`, Poppins
     - **"Comme Kylii FEC"** → deep navy `#050810`, teal `#47bbc3`, Cormorant Garamond + Inter
     - **"Comme Moha"** → light crème `#F9F6F1`, sidebar dark navy `#2A2755`, brand doré `#FFC800`, accent lavande `#6C63AC`, Inter (sans serif)
     - **"Nouvelle palette"** → demander couleur primaire, secondaire (optionnel), base sombre/claire, ambiance souhaitée. Inférer le reste avec une palette cohérente.

2. **Vérifier que le dossier cible n'existe pas déjà** (sinon appliquer la règle de détection de convention concurrente).

3. **Scaffolder** sous l'emplacement choisi :
   - `index.html` (depuis `assets/index-template.html`, remplir nav + plan)
   - `01-product-brief.html` à `12-wireframes.html` (12 fichiers depuis `assets/section-template.html`)
   - `decisions/index.html` (depuis adaptation du template, vide)
   - `assets/logo.{ext}` (si logo fourni)

   Chaque fichier porte :
   - Le titre `NN · Titre FR`
   - Le frontmatter (Version 0.1 Draft, date du jour, périmètre extrait du catalogue)
   - Une section "À rédiger" placeholder (juste un `<p>` informatif)
   - La nav complète et synchronisée

4. **Rapporter à Pierre** : où c'est créé, le nombre de fichiers générés, et lui rappeler que les sections sont vides, prêtes à être remplies au fil du projet.

## Standards inviolables

Pour tout fichier généré ou modifié par cette skill :

- HTML 5, `<html lang="fr">`, charset UTF-8, viewport meta.
- CSS **inline** dans `<style>`. Pas de feuille externe (sauf Google Fonts via `<link>`).
- Bloc `:root { ... }` en tête : tokens couleurs + fonts + `--sidebar-w` + `--content-max`.
- Layout 2 colonnes : sidebar sticky/fixed à gauche (280-320px), main à droite (max ~880-920px).
- Responsive `@media (max-width: 1024px)` : sidebar passe en bandeau supérieur, main pleine largeur.
- En-tête sidebar : logo + nom projet + sous-titre ("Spécification d'architecture" pour Pensaga, "Conception" pour Touquand/Kylii ; respecter ce qui existe).
- Nav numérotée 01→12 + section "Références" (ADRs et cahier des charges si applicable).
- Sur les pages de section (pas l'index) : sommaire local (TOC) sous la nav, pointant vers `#s1, #s2…`.
- H1 = `"NN · Titre"` pour les sections, `"{Projet} · Spécification d'architecture"` pour l'index.
- Bloc `.frontmatter` juste sous le H1 : table 3 lignes (Version, Dernière mise à jour ISO `YYYY-MM-DD`, Périmètre).
- H2 numérotées avec `<span class="h2-num">N.</span>Titre`, border-bottom, font serif si le projet en a un.
- Sections : `<section id="s1">…</section>`, `<section id="s2">…</section>`.
- Tables très utilisées pour structurer (plans, mappings, décisions, comparatifs) : header coloré uppercase mono, alignement top, hover sur les lignes.
- Footer en bas de page : `{Projet} · {sous-titre} · v{X.Y}`, font mono, couleur dim.
- JetBrains Mono universellement pour : code, numéros de section nav, captions, frontmatter labels, footer.

## Convention de nommage

- **Dossier projet** : nom human-readable, tel que Pierre le donne (`Touquand`, `Kylii FEC`, `Mon Projet`).
- **Fichiers de section** : `NN-slug.html` avec slug stable. Variations admises pour cohérence avec un projet existant :

  | # | Slug canonique | Variantes acceptées |
  |---|---|---|
  | 01 | `product-brief` | · |
  | 02 | `mvp-scope` | `scope`, `scope-v1` |
  | 03 | `domain-model` | · |
  | 04 | `architecture` | · |
  | 05 | `security` | · |
  | 06 | `roadmap` | · |
  | 07 | `epics-user-stories` | `epics-stories`, `epics` |
  | 08 | `design-system` | · |
  | 09 | `test-strategy` | · |
  | 10 | `coding-guidelines` | · |
  | 11 | `infrastructure-cicd` | `infra-cicd`, `infrastructure` |
  | 12 | `wireframes` | · |

  Pour un nouveau projet, prendre le slug canonique. Pour un existant, prendre celui déjà utilisé.

- **ADRs** : `decisions/NNNN-short-title.html` (4 chiffres séquentiels, kebab-case anglais), append-only.
- **Backups** : `{file}.html.bak` avant modification majeure.

## Workflow : migration depuis une convention concurrente

Quand Pierre choisit l'option (a) "migrer vers HTML" sur un projet en Markdown (ou autre format) :

1. **Inventorier** les sources existantes (lister tous les fichiers et leur structure).
2. **Définir la charte** : si un README ou équivalent contient déjà une palette/charte (cas Moha), l'extraire ; sinon demander à Pierre.
3. **Mapper** le contenu existant vers les 12 sections cibles (cf. `references/structure.md` pour le catalogue). Identifier explicitement :
   - Quelles sections ont du contenu source à porter.
   - Quelles sections seront en placeholder "À rédiger".
   - Quels contenus sources ne rentrent pas naturellement dans les 12 (à signaler à Pierre).
4. **Scaffolder** les 14 fichiers HTML normalement, en injectant le contenu mappé section par section. Les sections sans source restent en placeholder structuré.
5. **NE PAS supprimer les sources Markdown** : Pierre validera section par section, la suppression se fera dans une passe ultérieure explicitement demandée.
6. **Pour les projets longs ou denses** (>10 fichiers source ou >2000 lignes), envisager de déléguer le scaffold à un subagent avec un brief détaillé reprenant : la charte, le mapping section par section, et la liste des standards inviolables.

## Tirets cadratin (U+2014) et demi-cadratin (U+2013) : interdits

Aucun tiret cadratin (U+2014, em-dash) ni tiret demi-cadratin (U+2013, en-dash) ne doit apparaître dans un fichier généré ou modifié par cette skill, **sans aucune exception**, y compris dans les titres, le frontmatter, les blockquotes, les footers, les cellules de tableau, les énumérations et les commentaires HTML. Le chrome n'est pas une exception. Les rapports d'agent ne sont pas une exception. Les blocs `<title>` ne sont pas une exception.

### Pourquoi cette règle

Pierre maintient une typographie française stricte sans tirets cadratin sur ses projets (cas explicite : Moha). La cohérence visuelle de la documentation en dépend, et le tiret cadratin se glisse trop facilement par mimétisme avec d'autres outils. Une exception ouvre toujours la porte à des dérives ; pas d'exception, pas de débat.

### Contextes tentants et alternatives prescrites

| Contexte | Tentation | Alternative prescrite |
|---|---|---|
| Titre composé `<h1>Projet · Sous-titre</h1>` | em-dash | `Projet · Sous-titre` (puce médiane U+00B7) ou `Projet : Sous-titre` |
| Balise `<title>Projet · NN · Section</title>` | em-dash | `Projet · NN · Section` ou `Projet : NN · Section` |
| Footer `Projet · type · v0.1` | em-dash | `Projet · type · v0.1` |
| Frontmatter cellule `Architecture cible MVP : frontend, backend` | em-dash incise | `Architecture cible MVP : frontend, backend` ou `Architecture cible MVP (frontend, backend)` |
| Aparté en pleine phrase `Le cahier (comportement écran par écran) est dans...` | em-dash entre virgules | Parenthèses : `Le cahier (comportement écran par écran) est dans...` ou deux points : `Le cahier : comportement écran par écran. Il est dans...` |
| Liste avec tiret de tête `- item` | em-dash bullet | `-` ASCII ou `<li>` HTML |
| Cellule de table vide `<td>·</td>` | em-dash placeholder | `<td>·</td>` ou `<td>(à compléter)</td>` |
| User story `En tant que X, je veux Y` | em-dash séparateur | `En tant que X, je veux Y, afin de Z` (virgules) |
| Tableau "Sujet : Décision" | em-dash colonne | Deux colonnes séparées (`<th>Sujet</th><th>Décision</th>`) ou `Sujet : Décision` dans une seule cellule |

### Caractères autorisés et leurs usages

- `:` (deux-points) : séparateur explicite, définition, titre + description
- `·` (puce médiane U+00B7) : séparateur de chrome court, footer, navigation
- `,` (virgule) : incise courante, liste
- `(...)` (parenthèses) : aparté, précision
- `;` (point-virgule) : séparation forte dans une phrase
- `.` (point) : couper en deux phrases
- `-` (tiret ASCII U+002D) : kebab-case (`product-brief`), liste Markdown bullet, plage numérique simple

### Check post-traitement obligatoire

Après toute génération ou modification d'un fichier par cette skill, exécuter (les deux caractères recherchés sont U+2014 et U+2013, à insérer littéralement dans la regex au moment de l'exécution) :

```bash
grep -nP "\x{2014}|\x{2013}" <fichier>
```

Le résultat doit être **vide** (aucune ligne retournée). Si une seule occurrence est trouvée, ne pas livrer le fichier : corriger d'abord.

Pour vérifier l'ensemble d'un projet en une commande :

```bash
grep -rnP "\x{2014}|\x{2013}" /Users/pierrelefebvre/Documents/Claude/Projects/{Documentations|Moha/docs}/{Projet} && echo "FAIL" || echo "OK"
```

## Autres anti-patterns

À ne PAS faire :

- **Écrire dans une convention concurrente** (Markdown, AsciiDoc, etc.) sans avoir explicitement demandé et obtenu l'accord de Pierre. La convention est HTML autonome point. Si un projet est dans une autre convention, appliquer la règle de détection (s'arrêter et demander).
- Réécrire un fichier sans backup `.bak` au préalable.
- Changer la palette ou les fonts d'un projet existant sans demander confirmation explicite.
- Briser la cohérence de la nav : si on ajoute/renomme un fichier, ne jamais oublier de mettre à jour la sidebar des autres pages.
- Utiliser de l'anglais dans les titres ou le contenu (sauf termes techniques universels comme "API", "CI/CD", "MVP").
- Reformater le frontmatter (la table à 3 lignes Version / Dernière mise à jour / Périmètre est intouchable, +1 ligne Statut admise).
- Appliquer ce pattern à `Pilily Portail/`.
- Inventer de nouvelles sections en dehors du catalogue 12 (préférer une sous-section H2 dans une section existante).
- Importer des CSS/JS externes au-delà de Google Fonts.
- Supprimer des fichiers source Markdown lors d'une migration sans validation explicite section par section.

## Pourquoi ces conventions

Pierre maintient ces docs comme livrables de conception transmis aux équipes de dev (et à lui-même au fil du temps). Le format HTML autonome permet : lecture sans toolchain, hébergement statique trivial, archivage robuste, et un rendu visuel soigné qui reflète la qualité attendue du projet. La structure 12-sections est issue de l'expérience accumulée sur plusieurs projets : chaque section répond à une question spécifique du cadrage. La charte graphique par projet renforce l'identité produit dès la phase de conception.
