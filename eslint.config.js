import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default tseslint.config(
  { ignores: ['dist', 'public/mockServiceWorker.js', 'design-reference', '.agents', '.claude'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.strict, jsxA11y.flatConfigs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2023, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-hooks/exhaustive-deps': 'error',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      'no-console': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: "MemberExpression[property.name='innerHTML']", message: 'Use JSX, or the SafeHtml component.' },
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: 'Use the SafeHtml component.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'localStorage', message: 'No tokens or PII in JS-readable storage.' },
        { object: 'sessionStorage', message: 'No tokens or PII in JS-readable storage.' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    // React Three Fiber renders three.js props (position, args, intensity…) that jsx-a11y does not know.
    files: ['src/features/bag3d/**/*.tsx', 'src/features/chhutti/scene/**/*.tsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
);
