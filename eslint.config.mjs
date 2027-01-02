import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config(
  { ignores: ['ai-concierge-preview/assets/**', 'api/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['concierge/**/*.ts'], rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }], '@typescript-eslint/no-explicit-any': 'error' } },
  // Shared Node/Edge helpers and the root test suites use the same runtime globals as the concierge scripts.
  { files: ['lib/**/*.mjs', 'tests/**/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } } },
  { files: ['concierge/**/*.mjs'], languageOptions: { globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly', URL: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', document: 'readonly', innerWidth: 'readonly', fetch: 'readonly', WebSocket: 'readonly', AbortSignal: 'readonly' } } },
  // The flight's scene modules run in the browser only.
  { files: ['concierge/client/flight/*.js'], languageOptions: { globals: { window: 'readonly', document: 'readonly', performance: 'readonly', fetch: 'readonly', Image: 'readonly', DOMException: 'readonly', setTimeout: 'readonly' } } }
);
