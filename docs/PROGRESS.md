# Sudoku Training — état d'avancement

> État court, à tenir à jour à la fin de chaque fonctionnalité : ce qui est fait, les prochaines étapes, les points ouverts. Pas de journal daté : l'historique est dans git. Dernière mise à jour : 2026-11-28.

## Fait

- **Socle** : Angular 22 + Tailwind 4, génération statique (`outputMode: "static"`, toutes les routes pré-rendues au build, serveur Express retiré). Organisation `pages/` / `exercise/` / `board/` (voir `CLAUDE.md`).
- **Identité** : logo dans l'en-tête (pleine largeur), polices Google Fonts, couleurs en tokens Tailwind (`src/styles.css`), thème clair, fond blanc.
- **Accueil** (`/`, chargé en lazy) : grille du 14 novembre **codée en dur** (`public/data/exercices-2026-11-14.json`), navigation libre entre les questions (‹ › et ← →, ligne « date · k / N »).
- **Grille SVG** (`Board`) : composant générique, sans notion d'exercice, de solution ni d'étape. Il dessine un `BoardDrawing` : chiffres, candidats (soulignés, grisés, barrés, cerclés, encadrés), zones (verte, rouge hachurée), flèches avec pastille ; un élément `hidden` garde sa place sans être dessiné. Rendu porté de `renderCard`. L'exercice traduit une question et sa solution en dessin (`exercise-board-drawing.ts`), en masquant les étapes pas encore montrées.
- **Exercice** : question avec badges vert/rouge, boutons des candidats, « Found! » / « Lost », explication + piste, « ↺ Reset », « Next move → », question masquée après la réponse, focus et annonces pour les lecteurs d'écran.
- **Pas à pas** : animation des étapes du schéma (0,6 s par étape) et ronds numérotés cliquables pour n'afficher la solution que jusqu'à une étape.
- **Outillage** : Prettier (tout le projet, `.prettierignore`), ESLint avec angular-eslint (`pnpm lint`, règles d'accessibilité des templates et conventions du `CLAUDE.md`), CI GitHub Actions (lint, tests et build à chaque push, sur toutes les branches). Hooks git (lint au commit, tests au push) et hook Claude Code (Prettier après chaque modification). `CLAUDE.md` découpé : racine, `board/`, `exercise/`.
- **Mise en page** : l'exercice tient dans la hauteur de l'écran moins l'en-tête (minimum 30rem) ; empilé sur téléphone et tablette en portrait, côte à côte en `md:landscape` (grille sur toute la hauteur à gauche ; à droite, tout aligné en haut : navigation entre les coups, puis question et résultat).

## Revue du code (règles : « Code readability » et « State Management » du `CLAUDE.md`)

Revue composant par composant avec l'utilisateur, pour rendre le code explicite. Le détail de chaque changement est dans l'historique git.

- Fait : `App`, `Home`, l'exercice (`Exercise`, ses composants de présentation, `ExerciseStore` en trois features) et le board (calques SVG, géométrie rangée par sujet, tests ciblés, puis board générique piloté par un `BoardDrawing`).
- Tests : `pnpm test` couvre le board (géométrie, marques, flèches) et l'exercice (traduction en dessin, lecture de la solution). L'instantané des flèches (`exercise-board-arrows.spec.ts`, de la question à la scène du board) prouve que le placement reste celui de `renderCard` : ne jamais le régénérer pour faire passer un test. Deux autres instantanés fixent le rendu : le SVG du board pour un dessin qui utilise tout (`board.spec.ts`) et le dessin de vraies questions (`exercise-board-drawing.spec.ts`). Données de test partagées : `board/testing/`, `exercise/testing/`.
- Modèles : le fichier de grille est lu au chargement par `parseExerciseFile` (`exercise/exercise-file/`) vers un modèle en anglais ; ses noms de champs français n'apparaissent plus ailleurs (règle ESLint).

## Prochaines étapes (ordre proposé, à confirmer avec l'utilisateur)

1. **`index.json` + `scripts/build-index.mjs`** (scripts `prestart` / `prebuild`), puis accueil complet : tirage d'une grille au hasard, enchaînement des grilles, liste des grilles sous l'exercice.
2. **Page Grids** (`/grid/:nom`) et **menu** Home · Grids · Patterns.
3. **Page Patterns** (`/patterns`) : contenu de l'artefact « Motifs de sudoku », à fournir.

## Points ouverts

- `docs/sudoku-training-modele.html` : gardé pour l'instant ; à supprimer plus tard (tout ce qui servait est porté), en mettant à jour la SPEC et `CLAUDE.md`.
- Schéma de solution vérifié à l'œil seulement (pas de comparaison automatique avec le rendu de référence).
- `autresReponses` : géré dans le code mais jamais testé (la grille du 14 novembre n'en a aucune).
- Aucun audit AXE lancé pour l'instant, ni test avec un vrai lecteur d'écran (VoiceOver, NVDA), notamment l'annonce du verdict (zone `aria-live`).
- Couleurs à deux endroits : le vert et le rouge existent en tokens Tailwind (`src/styles.css`) et dans `TONE_COLORS` (`board/board-theme.ts`), et les ronds numérotés des étapes reçoivent les couleurs hexadécimales du board (`toneColor`). À ramener à une seule source, les tokens `@theme` de `src/styles.css` (y ajouter les couleurs propres au board), en même temps que la décision sur le contraste ci-dessous. Deux options à trancher : classes Tailwind dans les templates SVG (`fill-hyp`, table ton → classe complète, jamais `` `fill-${tone}` ``), ou `THEME` / `TONE_COLORS` gardés avec des valeurs `var(--color-…)` appliquées par `[style.fill]`.
- Tests visuels : les instantanés du SVG (`board.spec.ts`) comparent le code produit, pas l'image, et cassent à chaque refactorisation sans changement visible. Piste : comparaison de captures (Vitest browser mode + `toMatchScreenshot`), avec les polices en local et des références générées dans le même environnement que la CI ; ou, juste pour une migration, une comparaison ponctuelle avant / après.
- Contraste : texte blanc sur les couleurs des 3e et 4e branches (orange `#e07800`, turquoise `#0f9aa0`) sous le seuil WCAG AA (ronds numérotés et pastilles de la grille) ; à décider (assombrir ces couleurs ou non, ce qui change le rendu de référence).
- À tester sur un vrai téléphone (lisibilité du texte et de la grille), et dans Safari et Firefox.
- **Plus tard, quand la grille sera jouable** (à ne pas faire avant) :
  - zones : `Board` dessine une zone comme le rectangle qui entoure ses cases ; une zone en L ou en cases éparses demanderait un contour par case ou un vrai tracé ;
  - interaction : `Board` n'a aucune sortie (case cliquée), pas de navigation au clavier, et son accessibilité se limite à `role="img"` avec une étiquette ; une grille jouable demande un modèle d'accessibilité de type grille ;
  - tests : aucun audit AXE automatisé, et à part `board.spec.ts` aucun test n'affiche de composant (les templates de l'exercice ne sont vérifiés que par le build) ; ajouter des tests de composants avec `axe-core`.
- Numéro du coup dans l'URL : non pour l'instant ; à envisager sur `/grid/:nom`.
- Noms de champs du JSON en franglais : isolés dans `exercise/exercise-file/` ; à revoir côté export Python seulement si on veut changer le format du fichier lui-même.
- Langue de la SPEC et de ce fichier : gardée en français pour l'instant ; à passer en anglais plus tard, comme le reste du dépôt (mettre à jour la mention « in French » du `CLAUDE.md`).
