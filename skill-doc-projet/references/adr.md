# Architecture Decision Records (ADR) · convention doc_projet

Les ADRs documentent les décisions structurantes du projet. Ils sont **append-only** : on ne réécrit pas un ADR existant, on en crée un nouveau qui le supersede.

## Emplacement

`{Projet}/decisions/`
- `index.html` : landing page listant tous les ADRs (hérite du chrome du projet)
- `NNNN-short-title.html` : un fichier par décision (4 chiffres séquentiels, kebab-case)

## Numérotation

- 4 chiffres : `0001`, `0002`, ..., `0042`.
- Séquentielle, sans trou.
- Ne jamais réutiliser un numéro même si l'ADR est superseded.

## Format d'un ADR

Structure interne (à appliquer dans `<main class="content">`) :

```html
<h1>ADR NNNN · {Titre court}</h1>

<div class="frontmatter">
  <table>
    <tr><th>Statut</th><td>Proposé | Accepté | Superseded par ADR NNNN | Déprécié</td></tr>
    <tr><th>Date</th><td>2026-05-09</td></tr>
    <tr><th>Décideurs</th><td>Pierre, ...</td></tr>
    <tr><th>Sujet</th><td>{une phrase}</td></tr>
  </table>
</div>

<section id="s1">
  <h2><span class="h2-num">1.</span>Contexte</h2>
  <p>Pourquoi cette décision est nécessaire. Quel problème, quelles contraintes, quelles options envisagées.</p>
</section>

<section id="s2">
  <h2><span class="h2-num">2.</span>Décision</h2>
  <p>La décision retenue, formulée explicitement et sans ambiguïté.</p>
</section>

<section id="s3">
  <h2><span class="h2-num">3.</span>Options envisagées</h2>
  <p>Table comparative ou liste avec chaque option, ses pros, ses cons, et pourquoi elle a été retenue ou écartée.</p>
</section>

<section id="s4">
  <h2><span class="h2-num">4.</span>Conséquences</h2>
  <p>Implications de la décision : ce qui devient possible, ce qui devient contraint, ce qui change ailleurs dans le projet, dette éventuelle.</p>
</section>

<section id="s5">
  <h2><span class="h2-num">5.</span>Références</h2>
  <ul>
    <li>Lien vers section concernée dans la spec : <a href="../04-architecture.html">04 · Architecture</a></li>
    <li>Lien externe doc / RFC / article si pertinent.</li>
  </ul>
</section>
```

## Format de l'index ADR

`decisions/index.html` reprend le chrome (sidebar avec nav vers la spec, etc.) et présente :

```html
<h1>Architecture Decision Records</h1>

<div class="frontmatter">
  <table>
    <tr><th>Nombre d'ADRs</th><td>{N}</td></tr>
    <tr><th>Dernière décision</th><td>2026-05-09 · ADR NNNN</td></tr>
  </table>
</div>

<p>Ce log liste les décisions structurantes prises pour {Projet}. Chaque ADR est figé à sa date d'émission ; une décision modifiée donne lieu à un nouvel ADR qui supersede le précédent.</p>

<h2>Index</h2>
<table>
  <thead><tr><th>#</th><th>Titre</th><th>Statut</th><th>Date</th></tr></thead>
  <tbody>
    <tr><td>0001</td><td><a href="0001-stack-frontend.html">Stack frontend : React + Vite</a></td><td>Accepté</td><td>2026-04-12</td></tr>
    <!-- … -->
  </tbody>
</table>
```

## Quand créer un ADR

À créer dès qu'une décision :
- Engage la stack ou l'architecture (choix de techno, pattern, framework).
- Engage la sécurité (modèle d'auth, gestion PII).
- Engage l'économie (modèle de pricing, choix de provider payant).
- Engage la compatibilité (langues supportées, navigateurs cibles).
- Sera difficile à inverser (migration coûteuse, dette engagée).

À ne PAS transformer en ADR :
- Décisions cosmétiques mineures.
- Détails d'implémentation déjà couverts par les coding-guidelines.
- Choix réversibles à coût nul.

## Workflow d'ajout d'un ADR

1. Identifier le prochain numéro (`ls decisions/ | grep -v index | wc -l` puis +1).
2. Créer `decisions/NNNN-short-title.html` à partir de `assets/adr-template.html` (en remplaçant chrome avec celui du projet).
3. Remplir contexte, décision, options, conséquences.
4. Statut initial = "Proposé" si en discussion, "Accepté" si validée.
5. Ajouter une ligne dans `decisions/index.html` (table Index).
6. Si l'ADR supersede un précédent, mettre à jour le statut du précédent (`Superseded par ADR NNNN`) : c'est la SEULE modification autorisée d'un ADR existant.

## Anti-patterns

- Ne jamais réécrire un ADR pour "améliorer" la décision passée : créer un nouvel ADR.
- Ne jamais supprimer un ADR.
- Ne pas mélanger plusieurs décisions dans un même ADR : un ADR = une décision.
- Ne pas omettre la section "Conséquences" : c'est souvent la plus importante.
