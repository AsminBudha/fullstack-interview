const tseslint = require('typescript-eslint');
const prettierConfig = require('eslint-config-prettier');

const sharedRules = {
  '@typescript-eslint/no-explicit-any': 'warn',
  // Ignore unused function arguments (common in Express middleware/stubs)
  '@typescript-eslint/no-unused-vars': ['error', { args: 'none', varsIgnorePattern: '^_' }],
};

module.exports = tseslint.config(
  {
    files: ['src/**/*.{ts,js}'],
    extends: [...tseslint.configs.recommended, prettierConfig],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      ...sharedRules,
    },
  },
  {
    // JS files and TS files that intentionally use require() (legacy bridge or JSON loading)
    files: ['src/**/*.js', 'src/index.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
  {
    // Route stubs have intentionally unused imports pending implementation
    files: ['src/modern/routes/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  {
    files: ['tests/**/*.ts'],
    extends: [...tseslint.configs.recommended, prettierConfig],
    languageOptions: {
      parserOptions: {
        project: './tsconfig.test.json',
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      ...sharedRules,
    },
  },
  {
    ignores: ['dist/**', 'node_modules/**'],
  }
);
