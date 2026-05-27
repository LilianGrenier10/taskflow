# Chrome HTML/CSS commun · convention doc_projet

Ce document décrit l'anatomie HTML invariante partagée par tous les projets (Pensaga, Touquand, Kylii FEC). Seules les valeurs des tokens CSS varient selon la charte du projet ; la structure DOM et les classes restent identiques.

## Squelette d'une page

```html
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{Projet} · NN · {Titre}</title>
<!-- Google Fonts (selon la charte du projet) -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family={Serif}&family={Sans}&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>
  /* Tokens : :root + variantes thème si bi-thème */
  :root { /* tokens couleurs + fonts + sidebar-w + content-max */ }
  /* Reset, base, layout, sidebar, nav, content, h1-h4, frontmatter, table, blockquote, code, footer, responsive */
</style>
</head>
<body>
<div class="layout">

  <aside class="sidebar">
    <div class="sidebar-brand">
      <img src="assets/logo.{ext}" alt="" />
      <span>{Projet}</span>
    </div>
    <div class="sidebar-subtitle">{Sous-titre, ex: "Spécification d'architecture"}</div>
    <ul class="nav">
      <li><a href="index.html"><span class="nav-num">∎</span>Index</a></li>
      <li class="nav-section">Spécification</li>
      <li><a href="01-product-brief.html"><span class="nav-num">01.</span>Produit</a></li>
      <li><a href="02-mvp-scope.html"><span class="nav-num">02.</span>Périmètre v1</a></li>
      <!-- ... 03 vers 12 ... -->
      <li class="nav-section">Références</li>
      <li><a href="decisions/index.html"><span class="nav-num">▸</span>Décisions (ADR)</a></li>
    </ul>
    <!-- TOC local sur les pages de section uniquement -->
    <div class="toc-title">Sommaire</div>
    <ul class="toc">
      <li><a href="#s1">1. Titre</a></li>
      <!-- … -->
    </ul>
  </aside>

  <main class="content">
  <div class="content-inner">

    <h1>NN · {Titre}</h1>

    <div class="frontmatter">
      <table>
        <tr><th>Version</th><td>0.1 (Draft)</td></tr>
        <tr><th>Dernière mise à jour</th><td>2026-05-09</td></tr>
        <tr><th>Périmètre</th><td>{description courte du périmètre}</td></tr>
      </table>
    </div>

    <p>{Paragraphe d'introduction qui résume le contenu de la page.}</p>

    <section id="s1">
      <h2><span class="h2-num">1.</span>Titre section</h2>
      <!-- contenu -->
    </section>

    <!-- … s2, s3 … -->

    <div class="footer">
      {Projet} · {sous-titre} · v0.1
    </div>

  </div>
  </main>
</div>
</body>
</html>
```

## Tokens : variantes par projet

### Pensaga (dark + gold)

```css
:root {
  --bg: #0a0e14; --bg-elev: #0f1520; --bg-elev-2: #161d2b;
  --border: #1f2937; --border-soft: #182030;
  --text: #e5e7eb; --text-soft: #9ca3af; --text-dim: #6b7280;
  --gold: #d4af37; --gold-soft: #b8961f;
  --cyan: #67e8f9; --cyan-soft: #22d3ee;
  --red: #f87171; --green: #4ade80; --orange: #fb923c;
  --code-bg: #0d131e;
  --sidebar-w: 320px; --content-max: 880px;
}
```
Fonts : Cormorant Garamond (serif H1/H2/brand), Inter (sans body), JetBrains Mono (code/captions).

### Touquand (bi-thème light/dark + coral)

```css
[data-theme="light"]{
  --bg:#FFFBF6; --surface:#FFF1E2; --surface-2:#FFE5C9;
  --text:#0A0A0A; --text-dim:#3A3633; --text-faint:#8A8480;
  --brand:#FF6B57; --brand-deep:#FF4E2D; --brand-tint:#FFE5DC;
  --accent:#FFD23F; --accent-deep:#FFB733;
  /* … */
}
[data-theme="dark"]{
  --bg:#0A0A0A; --surface:#141414; --surface-2:#1F1F1F;
  --text:#FAFAFA; --text-dim:#A8A8A8; --text-faint:#5A5A5A;
  /* mêmes brand/accent */
}
:root{
  --r-sm:6px; --r-md:10px; --r-lg:14px; --r-xl:18px;
  --sidebar-w:288px; --content-max:920px;
  --font:'Poppins',system-ui,sans-serif;
  --font-mono:'JetBrains Mono',ui-monospace,monospace;
}
```
Fonts : Poppins (sans body), JetBrains Mono (code). Pas de serif.

### Kylii FEC (deep navy + teal)

```css
:root {
  --bg: #050810; --bg-1: #0a0f1c; --bg-2: #0f1626; --bg-3: #141d31;
  --line: #1c2438; --line-2: #25304a;
  --ink: #e7ecf5; --ink-2: #b3bdd2; --ink-3: #7a86a1; --ink-4: #4d5871;
  --brand: #47bbc3; --brand-soft: #6ed7df;
  --accent: #4df4ff; --accent-soft: #80f8ff;
  --green: #4ade80; --red: #f87171; --orange: #fb923c;
  --r-1: 4px; --r-2: 6px; --r-3: 8px;
  --serif: 'Cormorant Garamond', Georgia, serif;
  --sans: 'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
  --mono: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace;
}
```
Fonts : Cormorant (serif), Inter (sans), JetBrains Mono (mono).

### Moha (light crème + sidebar dark navy)

```css
:root {
  /* Bases : fond crème, surfaces blanches/chaudes */
  --bg: #F9F6F1; --bg-elev: #FFFFFF; --bg-elev-2: #F1ECE3;
  --border: #E5DFD4; --border-soft: #EFEAE0;
  /* Texte : navy indigo */
  --text: #2A2755; --text-soft: #4D4A78; --text-dim: #807DA4;
  /* Sidebar dark navy (contraste fort avec le main crème) */
  --sidebar-bg: #2A2755; --sidebar-bg-elev: #322F66;
  --sidebar-text: #E0DEEC; --sidebar-text-soft: #B8B5D6; --sidebar-text-dim: #807DA4;
  --sidebar-border: #3D3A6E;
  /* Brand jaune doré */
  --brand: #FFC800; --brand-deep: #C9A100;
  /* Accent lavande */
  --accent: #6C63AC; --accent-soft: #8A82C2;
  /* Sémantique */
  --green: #1FAB50; --red: #EF4444; --orange: #FB923C;
  /* Code (fond navy + texte doré) */
  --code-bg: #2A2755; --code-fg: #FFC800;
  --sidebar-w: 300px; --content-max: 900px;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```
Fonts : Inter (sans, weight 700/800 pour H1/H2, pas de serif), JetBrains Mono (mono).
Particularité : sidebar **dark** (navy) sur un main **light** (crème), avec le brand doré comme couleur d'accent rare. Ajouter une classe `.badge` pour les statuts SCAFFOLD/EN COURS/À JOUR (orange/lavande/vert).

## Anatomie détaillée par bloc

### Sidebar

- `width` ou `grid-template-columns` : 280-320px selon le projet.
- `position: fixed` ou `sticky`, `height: 100vh`, `overflow-y: auto`.
- En-tête : logo (32-44px, `border-radius` ~10px) + nom projet (font serif si présent, sinon sans bold) + sous-titre (mono uppercase, 10-12px, dim).
- Nav : liste `<ul>` avec `<li>` simples ou des `<li class="nav-section">` pour les sous-titres ("Spécification", "Références").
- Liens : padding ~7px, `border-radius` 4-5px, hover = bg surface, active = bg surface + couleur brand + border-left brand.
- Numéro : `<span class="nav-num">NN.</span>` en mono, ~11px, dim.
- TOC local : section "Sommaire" sous la nav, mêmes styles mais plus dense, ancres vers `#s1` etc.

### Frontmatter

- `<div class="frontmatter">` avec une table 3 lignes.
- Bordure légère, fond surface, padding ~18-22px.
- `th` : 200px de large, mono dim, label "Version" / "Dernière mise à jour" / "Périmètre".
- `td` : valeur en couleur text normale.
- Date au format ISO `YYYY-MM-DD`.

### H1

- Font serif si projet en a un (Pensaga, Kylii FEC), sinon font sans bold (Touquand).
- Taille 42-64px.
- Couleur brand (gold pour Pensaga, brand-deep pour Touquand, brand teal pour Kylii).
- Format : `NN · Titre` pour les sections, `Projet · Type` pour l'index.

### H2

- Font serif si projet a un.
- Taille 28-32px.
- `border-bottom: 1px solid var(--border)`, `padding-bottom: 12px`, `margin: 56px 0 18px`.
- Préfixé d'un `<span class="h2-num">N.</span>` en mono, couleur brand, vertical-align ajusté.
- Sections wrappées dans `<section id="sN">` pour les ancres TOC.

### H3

- Font sans, semi-bold, ~17px, couleur brand.
- `margin: 32px 0 12px`.

### H4

- Font mono, ~14px, semi-bold, couleur accent (cyan/secondaire).
- `letter-spacing: 0.2px`.

### Tables

- `border-collapse: collapse`, `width: 100%`, `margin: 18px 0`.
- Bordure extérieure légère, `border-radius` 6-8px, `overflow: hidden`.
- `th` : fond surface-2, couleur brand, uppercase, mono, font-size 12px, letter-spacing 0.5-1px.
- `td` : padding 10-14px, border-bottom soft, vertical-align top, couleur text-soft.
- `tr:hover td` : fond surface-2, couleur text plein.
- Pour la frontmatter : table sans bordures, transparente.

### Blockquote

- `border-left: 3px solid var(--brand)`, padding-left 16-20px.
- Couleur text-soft, italique optionnel.
- Utilisé pour vision, principes, citations.

### Code inline

- Font mono, fond `--code-bg`, couleur brand ou accent (cyan).
- `padding: 2px 6px`, `border-radius: 3px`, bordure soft.
- `font-size: 12.5px`.

### Footer

- `margin-top: 80px`, `padding-top: 24px`, `border-top: 1px solid var(--border)`.
- Font mono, ~11-12px, couleur dim.
- Format : `{Projet} · {sous-titre} · v{X.Y}`.

### Responsive

```css
@media (max-width: 1024px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: relative; height: auto; border-right: none; border-bottom: 1px solid var(--border); }
  .content { padding: 40px 32px 64px; }
}
```

## Scrollbar custom

Optionnel mais présent dans Pensaga et Touquand :
```css
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: var(--text-dim); }
```

## Toggle de thème (Touquand uniquement)

Si le projet a un bi-thème, ajouter sous le brand sidebar :

```html
<div class="theme-toggle">
  <button data-theme-set="light">☀</button>
  <button data-theme-set="dark">☾</button>
</div>
```

Avec un petit script JS inline qui set `data-theme` sur `<html>` et persiste dans `localStorage`.

## Pour adapter à un nouveau projet

1. Copier le squelette ci-dessus.
2. Choisir une palette : 4 niveaux de fond, 4 niveaux de texte, 1 brand + 1 accent + 3 sémantiques (red/green/orange), borders.
3. Choisir 2 ou 3 fonts (au moins une mono = JetBrains Mono).
4. Définir `--sidebar-w` et `--content-max`.
5. Garder toutes les classes (`.layout`, `.sidebar`, `.nav`, `.frontmatter`, `.h2-num`, etc.) identiques pour préserver la sémantique.
