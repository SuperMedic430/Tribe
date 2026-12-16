// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: [
      'dist/*',
      '.expo/*',
      'coverage/*',
      'src/brand/generated/*',
      'src/lib/database.types.ts',
      'src/legal/generated.ts',
    ],
  },
  {
    rules: {
      // Les journaux peuvent contenir des données personnelles : on n'en laisse pas dans l'app.
      'no-console': 'error',
      // Le client Supabase se crée à un seul endroit (src/lib/supabase.ts).
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              importNames: ['createClient'],
              message: 'Utiliser getSupabase() de @/lib/supabase : un seul client, une seule configuration.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/supabase.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['scripts/**'],
    rules: { 'no-console': 'off' },
  },
]);
