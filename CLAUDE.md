# CLAUDE.md — Portfolio 3D de Marc Foucher

Refonte complète de `MarcFoucher7.github.io` : un studio de musique en 3D, avec une vraie batterie jouable au centre, qui porte tout le portfolio.
**Objectif business : décrocher un stage de fin de BUT3 (3 mois) en développement fullstack.** Le site doit prouver la maîtrise technique en 3 secondes et donner accès au CV en 1 clic.

Priorités, dans l'ordre : **contenu lisible & accès CV > performance (60 fps, mobile) > direction artistique > storytelling au scroll > finitions**.

## Contraintes non négociables

- **Hébergement : GitHub Pages, site utilisateur** (`https://marcfoucher7.github.io/`, base `/`). Build Vite → déploiement via GitHub Actions (`actions/deploy-pages`), pas de commit du `dist/`.
- **Bilingue FR / EN** : toutes les chaînes dans `src/i18n/fr.ts` et `src/i18n/en.ts`, langue persistée, attribut `<html lang>` à jour. Aucun texte en dur dans les composants.
- **Thème sombre / clair** : tokens CSS sur `:root`, sombre par défaut (« Session de nuit »), choix persisté. Le studio suit le thème : couleurs des murs, lumières, brouillard et environnement de reflets.
- **PDF servis depuis `public/docs/`** : `cv-marc-foucher-fr.pdf`, `cv-marc-foucher-en.pdf`, `lettre-recommandation-all4tec.pdf`, `rapport-stage-ebios-rm.pdf`. Le bouton CV sert le PDF de la langue active.
- **Page Dossier S3** (`dossier/index.html`) : route `/dossier/`, sobre, même design system, sans 3D.
- Tout le contenu (texte, liens, PDF) reste accessible **sans WebGL**, sans son et au clavier.
- **Page /veillard/** (lien envoyé à l'équipe pédagogique, non indexée) : le même site plus la rubrique « Mes compétences BUT » (compétences et AC S3/S4, mortier 3D sur le guéridon). Elle n'existe pas comme fichier : le plugin `schoolPage` de `vite.config.ts` la génère depuis `index.html` (attribut `data-variant="school"`, lu par `src/variant.ts`). Les données viennent de la page Dossier (`src/content/but.ts`, à tenir synchronisées). La page `/` des recruteurs ne change pas.

## Direction artistique : « Studio MF »

Un studio d'enregistrement de nuit, filmé comme un clip. Marc est batteur depuis 9 ans : la batterie est l'objet signature, et elle se joue.

- **Signature** : une batterie 5 fûts modélisée en procédural (dimensions réelles : grosse caisse 22", caisse claire 14", toms 10"/12", tom basse 16", charleston 14", crash 18", ride 20"). Chaque pièce se joue à la souris (clic, Maj + clic pour ouvrir le charleston), au clavier (B, S, H, G, T, Y, F, C, R) ou avec le pad du hero. Le son est synthétisé en WebAudio (aucun fichier audio), avec réverbération, compresseur et VU-mètre. Le bouton « Lancer le groove » joue un rythme à 96 BPM qui anime toute la scène (néon, LED, projecteur, caméra, REC qui clignote).
- **Vue éclatée** (section Compétences, épinglée sur grand écran) : le scroll démonte la batterie (cercles, peaux, tirants, fûts), puis met en avant une pièce par groupe de compétences, avec des étiquettes accrochées en 3D et une carte de détail ; elle se remonte en fin de section. Sur mobile, les mêmes contenus sont présentés en cartes, avec un bouton « Écouter » par pièce.
- **Plans de caméra par section** : hero (batterie entière), manifeste (gros plan sur la peau de grosse caisse au logo MF), vue éclatée (orbite), étude de cas (le D20 sur le guéridon, qui roule à chaque étape), projets (l'écran du studio affiche le projet survolé), parcours (vue de dessus, en setlist), à côté du code (vue du tabouret), contact (plan large).
- **Décor** : murs lie-de-vin, mousse acoustique, diffuseur en bois, tapis à motifs, néon « MF », bandeaux LED ambrés, enceintes, micro overhead, guéridon et D20, écran mural avec voyant REC.
- **Palette** : nuit `#150A0D` (fond), crème `#F6EAD9` (texte), ambre tungstène `#FF9A2E` (accent), sarcelle `#5FD8C9` (repères techniques, vue éclatée), rouge REC `#FF3D4A`, laque émeraude pailletée `#0D5B52` pour les fûts. Jour : papier chaud `#F1E5D5` et encre lie-de-vin `#26090E`.
- **Typo** : Big Shoulders Display (titres ; tailles bornées par `clamp()` dans `tokens.css`, jamais en pleine largeur : le texte ne doit pas masquer la scène ni faire « affiche »), Schibsted Grotesk (texte), JetBrains Mono (étiquettes `.label`, touches `kbd`).
- **Codes Awwwards utilisés** : preloader « Soundcheck » avec compteur réel, en-tête avec horloge du studio et groove, menu plein écran, curseur personnalisé qui nomme la pièce survolée, boutons magnétiques, manifeste révélé mot à mot, sections épinglées, grain, voile de lisibilité dosé par section.
- **Garde-fous** : tout le contenu reste dans le DOM et accessible ; aucun son sans geste de l'utilisateur (clic, touche), bouton « Son » pour tout couper (préférence persistée) ; mouvement réduit = pas de preloader, pas de smooth scroll, pas de curseur, caméra sans transition.

## Contenu source (à préserver, réorganiser, jamais inventer)

Ne pas inventer de compétences, chiffres, dates ou projets.

- **Hero** : Marc Foucher, étudiant BUT Informatique (IUT Laval), recherche d'un stage de fin de BUT3 de 3 mois. CTA dès le premier écran : CV et contact ; puis lettre de recommandation, contact, GitHub, LinkedIn.
- **Compétences** (groupes dans `skills`, une pièce de la batterie par groupe dans `src/content/kit.ts`, 7 groupes au maximum) : grosse caisse = langages (Java POO/MVC/JavaFX, design patterns, Python/FastAPI, Kotlin, C#, Swift) · caisse claire = web fullstack (TypeScript, React, Node.js, PHP/Symfony, HTML/CSS, Figma) · toms = 3D, XR et temps réel (R3F, Three.js, Blender, Unity, XR Interaction Toolkit, Colyseus) · tom basse = données (MySQL, SQL Server, SQLite, Redis, Elasticsearch/Kibana, MCD/MLD) · charleston = tests, qualité et méthode (pytest, Robot Framework, ESLint/Prettier, hooks Git, Conventional Commits, Lighthouse CI, Scrum) · crash = DevOps (Git, GitLab CI/CD, Docker Compose, Docker-in-Docker, Linux, Tailscale) · ride = langues, certifications et savoir-être.
- **Stage ALL4TEC (avril-juillet 2026)** — projet phare : adaptation en ligne du serious game EBIOS RM. React, TypeScript, Colyseus (WebSockets), R3F, Blender, GitLab, Tuleap. Points clés : synchro temps réel, reconnexion après F5, interfaces `IState` partagées, dés 3D D4/D20 animés par quaternions (slerp), 330+ alertes ESLint corrigées, MVP validé. Démo : https://ebios-lejeu.all4tec.net/
- **Projets** (`featured` = grande ligne, les autres en liste compacte) : TrachVR (SAÉ BUT3, Unity/XR, Meta Quest), AI Coding Assistant (R5.05, Python/FastAPI/pytest), Plateforme DevOps auto-hébergée (R5.09, GitLab CE, Docker-in-Docker, Tailscale), Automatisation RPA du recrutement (R5.07, Robot Framework) ; puis Aviatech (perso, Processing + Arduino), MyDressing (perso, Swift/SwiftUI), Perudo (BUT2, Kotlin), Timeline Game (Java, JavaFX, Maven). Visuels 16:10 en WebP dans `public/images/` (aussi affichés sur l'écran du studio) ; les visuels provisoires sont des illustrations marquées `TODO(Marc)`.
- **Parcours** : Bac général mention Bien (maths-physique), stage ALL4TEC (avril-juillet 2026), BUT3 Informatique à l'IUT de Laval en 2026-2027 (parcours « Réalisation d'applications : conception, développement, validation »), stage de fin de BUT3 (3 mois) recherché. Certifications : TOEIC Listening B2, Projet Voltaire niveau Affaires, MOOC EBIOS RM (Club EBIOS).
- **Autres** : 5 ans de vente sur les marchés (relation client, autonomie), batterie (9 ans), handball.
- **Contact** : foucher.marc7@gmail.com · github.com/MarcFoucher7 · linkedin.com/in/marc-foucher-64397a38a/

Bugs de l'ancien site corrigés (à ne pas réintroduire) : liens `TON_GITHUB` / `TON_LINKEDIN`, footer « © 2025 », `_config.yml` titré « Octocat's homepage ».

TODO connus : dépôts publics des projets (`repo` dans `src/content/profile.ts`, aucun public pour l'instant), captures pour remplacer les visuels provisoires, entreprise du stage de fin de BUT3 (3 mois à partir du 22 mars 2027).

## Stack

| Rôle      | Outil                                                                                 |
| --------- | ------------------------------------------------------------------------------------- |
| Build     | Vite + React 18 + TypeScript strict                                                   |
| 3D        | `three`, `@react-three/fiber` (sans drei), géométries procédurales                    |
| Post      | `@react-three/postprocessing` : Bloom, Vignette, ToneMapping ACES (qualité haute)     |
| Animation | `gsap` (ScrollTrigger, SplitText) + `@gsap/react` (`useGSAP`)                         |
| Scroll    | `lenis` piloté par le ticker GSAP                                                     |
| État      | `zustand` (section, langue, thème, qualité, son, groove) + objets mutables pour la 3D |
| Audio     | WebAudio natif : voix synthétisées, réverbération par convolution, séquenceur         |
| Qualité   | ESLint + Prettier stricts, `tsc --noEmit`                                             |

Ne pas ajouter d'autre librairie sans justification écrite.

## Architecture

```
index.html             # page principale (script inline : langue + thème avant le rendu)
dossier/index.html     # page Dossier S3, HTML statique (spans .lang-fr / .lang-en)
src/
  main.tsx, App.tsx
  i18n/                # fr.ts, en.ts, useT() pour l'interface, useL() pour le contenu bilingue
  content/             # données typées : internship.ts, profile.ts, kit.ts (compétences par pièce), but.ts (AC, /veillard/)
  variant.ts           # SCHOOL : vrai sur /veillard/
  kit/ids.ts           # identifiants des pièces, raccourcis clavier
  audio/
    engine.ts          # contexte WebAudio paresseux, compresseur, réverb, analyseur (VU-mètre)
    voices.ts          # synthèse : grosse caisse, caisse claire, toms, cymbales (banc métallique)
    hits.ts            # hit() = son + événement visuel ; onHit() pour la 3D
    groove.ts          # séquenceur 96 BPM avec anticipation, onBeat()
  canvas/
    SceneHost.tsx      # détection WebGL, chargement de la scène pendant le preloader
    Experience.tsx     # <Canvas> unique (événements écoutés sur #root), garde-fou de performance
    CameraRig.tsx      # un plan par section, orbite de la vue éclatée, parallaxe, secousse
    Effects.tsx        # post-traitement (qualité haute uniquement)
    state.ts           # kitState : éclatement, focus, survol, énergies, étiquettes projetées
    kit/               # la batterie : Kit, Piece (interaction), Drum, Cymbal/HiHat, Stands,
                       # layout (implantation + éclatement), geometry, materials, textures
    studio/            # le décor : Room, Props, Monitor, D20, Mortarboard (/veillard/), table, Lights, lighting, environment
  dom/
    sections/          # Hero, Manifesto, KitSection, CaseStudy, Projects, Background, Beyond, Contact, Footer
    ui/                # Preloader, Header, Menu, Cursor, KeyPad, GrooveButton, VuMeter, Toggles
  hooks/               # useReveal, useMagnetic, useSectionTracking, useClock, useDrumKeys, useAudioSync
  animation/lenis.ts   # Lenis piloté par le ticker GSAP, verrouillage du scroll
  store/               # app.ts (zustand), scroll.ts (valeurs mutables 60 fps), storage.ts
  styles/              # tokens.css, base.css (partagé), home.css
  dossier/             # script et styles de la page Dossier S3
public/
  docs/                # PDF (CV FR/EN, recommandation, rapport)
  images/              # visuels projets en WebP (affichés aussi sur l'écran du studio)
  og.png, favicon.svg, robots.txt, sitemap.xml, dossier.html (redirection), .nojekyll
```

- **Un seul `<Canvas>`**, `position: fixed`, monté une fois. Ses événements sont écoutés sur `#root` : `main` a `pointer-events: none`, seuls les blocs d'interface (`[data-ui]`, liens, boutons) les reprennent, pour que la batterie reste jouable à travers le texte.
- Le DOM porte le contenu (SEO, accessibilité) ; la 3D réagit au store (section) et à `kitState` (éclatement, frappes).
- Contenu typé dans `src/content/`, jamais en dur dans le JSX.
- Aucun fichier 3D ni audio : tout est procédural (géométries, textures canvas, environnement PMREM, sons). Si un `.glb` est ajouté un jour, l'optimiser avant de le commiter (voir plus bas).
- Exception à l'essai : crash et ride modélisées avec Sculta (`tools/models/cymbals.py` génère `cymbals.sculta`, exporté puis optimisé en meshopt dans `public/models/cymbals.glb`, 70 ko). Chargées par `kit/cymbalModels.ts` ; la version procédurale reste affichée tant que le fichier n'est pas chargé ou s'il échoue. Régénérer : `python3 tools/models/cymbals.py > tools/models/cymbals.sculta && npx -y sculta-3d@0.4.6 eval --strict --scene --out /tmp/c.glb tools/models/cymbals.sculta && npx @gltf-transform/cli optimize /tmp/c.glb public/models/cymbals.glb --compress meshopt`.

## Règles R3F / Three.js

- **Jamais** de `setState` dans `useFrame` : muter les refs ou `kitState`.
- **Jamais** d'allocation (`new Vector3`, géométrie, matériau) dans `useFrame` : `useMemo` ou constante module.
- Animations basées sur `delta` (borné à 0,1 s) ; amortissement exponentiel ou `MathUtils.damp`.
- Réalisme sans fichier : le relief vient de cartes de normales calculées depuis des cartes de hauteur canvas (`normalFromHeight`, filtre de Sobel, dans `kit/textures.ts`) : veinage du parquet, trame du tapis, paillettes de la laque, grain des peaux, stries des cymbales. Les profils (cercles, peaux, fûts) sont des `LatheGeometry`. Les ombres de contact au sol sont peintes (`contactGeometry` dans `Room.tsx`) pour ancrer les objets même en qualité basse.
- Objets répétés en `InstancedMesh` (tirants, mousse, diffuseur) ; pièces fixes fusionnées (`mergeGeometries`) pour limiter les draw calls.
- Rotations : quaternions + `slerp` (le D20, savoir-faire du stage).
- `outputColorSpace = SRGBColorSpace`, tone mapping ACES Filmic.
- `dispose()` de tout ce qui est créé manuellement (géométries, matériaux, textures, environnement).
- Le rendu s'arrête quand le menu plein écran est ouvert (`frameloop="never"`).

## Animation & scroll

- Lenis pilote le scroll : `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker`.
- Sections épinglées (vue éclatée, étude de cas) en `gsap.matchMedia()` : épinglées au-dessus de 900 px, en cartes empilées en dessous.
- Dans `onUpdate`, ignorer l'appel si `!self.isActive` : il passe après `onToggle`, et un saut au-delà de la section (lien du menu) laisserait sinon l'état « éclaté ». La batterie se remonte aussi d'office hors de la section `kit`.
- `prefers-reduced-motion` : pas de smooth scroll, caméra sans transition, transitions CSS à **0 s** (pas 0,01 ms : une durée non nulle fait lire d'anciennes valeurs à ScrollTrigger).
- Titres révélés par ligne (SplitText `mask: 'lines'`) : le masque `.split-mask-line-mask` a un padding haut pour ne pas couper les accents des capitales.

## Budgets de performance

- JS initial (gzip) **< 250 ko** hors chunk 3D ; le chunk 3D est chargé en lazy pendant le preloader.
- Draw calls **< 100** dans la passe principale ; triangles **< 300k** desktop, **< 150k** mobile.
- LCP **< 2,5 s**, CLS **< 0,1** ; Lighthouse ≥ 90 en Accessibilité, Bonnes pratiques, SEO.
- Garde-fou : sous 40 fps, DPR à 1, puis qualité basse (sans ombres ni post-traitement). Mobile : qualité basse d'office.
- Sans WebGL : pas de scène, mais le site reste complet (le preloader se termine sans elle).
- Mesures actuelles (build de prod) : JS initial 120 ko gzip ; chunk 3D 254 ko gzip ; ≈ 86 draw calls et ≈ 100k triangles en vue éclatée (passe principale). Aucun asset 3D ni audio téléchargé.

```bash
npx @gltf-transform/cli optimize in.glb public/models/out.glb --compress meshopt --texture-compress ktx2
```

## Accessibilité & SEO

- Titres hiérarchisés, landmarks, focus visible, navigation clavier complète, contrastes AA dans les deux thèmes (voile de lisibilité `.scrim`, portée réglée par section).
- Le canvas est `aria-hidden` ; aucune information n'existe uniquement en 3D (la vue éclatée a sa liste complète dans le DOM, chaque pièce a son bouton).
- Raccourcis clavier de la batterie ignorés dans les champs de saisie et avec Ctrl/Cmd/Alt.
- Balises `<title>`, meta description, Open Graph (`public/og.png`, capture du hero), `hreflang` FR/EN, favicon.

## Outils de mise au point

- `?debug` expose `window.__studio` (`kitState`, `useApp`, `ScrollTrigger`, `gl` pour `gl.info.render`).
- `?nointro` saute le preloader ; `?snap` supprime les transitions de caméra ; `?hq` fige la qualité haute (captures, image de partage).

## Conventions

- TypeScript strict, **aucun `any`**, pas d'assertion non nulle, JSDoc sur les fonctions exportées (standard appliqué en stage).
- Composants fonctionnels, un par fichier, PascalCase ; hooks en `useXxx`.
- Commits conventionnels (`feat:`, `fix:`, `perf:`, `refactor:`), un commit par étape logique.
- Attention à la casse des noms de fichiers : le Mac est insensible à la casse, GitHub Actions (Linux) ne l'est pas.

## Workflow attendu

1. Avant chaque section : proposer la mise en scène en quelques lignes (caméra, mouvement, timing), attendre validation si c'est un choix de direction artistique.
2. Faire d'abord la version DOM complète et lisible, puis ajouter la 3D, puis raffiner.
3. Après chaque ajout 3D : indiquer l'impact (poids, draw calls, fps observés).
4. Ne jamais commiter d'asset non optimisé.
5. Une tâche n'est finie que si `npm run lint`, `npx tsc --noEmit` et `npm run build` passent.

## Commandes

```bash
npm run dev       # dev
npm run build     # build prod (dist/)
npm run preview   # test du build
npm run lint      # ESLint
npx tsc --noEmit  # typage
```
