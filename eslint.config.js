// @ts-check
/// <reference types="node" />
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.createProcessor(),
    // Type information, needed by rules such as no-uncalled-signals.
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      // Project conventions (.claude/rules/), not enabled by the recommended presets:
      // signals for state, `input()`/`output()`/`model()`, readonly outputs.
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-output-readonly': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/computed-must-return': 'error',
      // Host bindings in the `host` object, not @HostBinding / @HostListener.
      '@angular-eslint/prefer-host-metadata-property': 'error',
      // `@Service()` rather than `@Injectable({ providedIn: 'root' })`.
      '@angular-eslint/prefer-service-decorator': 'error',
      // Prerendering: no direct `document` access (does not exist at build time).
      '@angular-eslint/no-global-document': 'error',
    },
  },
  {
    // The exercise file format (French field names) stays in exercise-file/: the rest of the app
    // uses the model of exercise-model.ts, read from the file by parseExerciseFile.
    // (The board block below has its own no-restricted-imports, which also forbids this import.)
    files: ['src/app/**/*.ts'],
    ignores: ['src/app/exercise/exercise-file/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/exercise-file-model'],
              message:
                'The exercise file format stays in exercise/exercise-file/: use the model of exercise-model.ts.',
            },
          ],
        },
      ],
    },
  },
  {
    // Rules of the board domain, being renamed grid (src/app/grid/ holds the layers moved so far).
    files: ['src/app/board/**/*.ts', 'src/app/grid/**/*.ts'],
    rules: {
      // The board is generic: it draws a BoardDrawing and knows nothing about exercises or pages.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/exercise', '**/exercise/**', '**/pages', '**/pages/**'],
              message:
                'The board is generic: it must not depend on the exercise or the pages (callers build a BoardDrawing).',
            },
          ],
        },
      ],
      // The board layers: inside an <svg>, a custom element is not drawn, so a layer is an
      // attribute on a <g> (g[appGridLines]). Everywhere else, components are elements.
      '@angular-eslint/component-selector': [
        'error',
        [
          { type: 'element', prefix: 'app', style: 'kebab-case' },
          { type: 'attribute', prefix: 'app', style: 'camelCase' },
        ],
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      // Project conventions (.claude/rules/), not enabled by the recommended presets.
      '@angular-eslint/template/prefer-ngsrc': 'error',
      '@angular-eslint/template/prefer-class-binding': 'error',
      '@angular-eslint/template/prefer-style-binding': 'error',
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
    },
  },
]);
