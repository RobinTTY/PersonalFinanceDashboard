import mantine from 'eslint-config-mantine';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// @ts-check
export default defineConfig(
  tseslint.configs.recommended,
  ...mantine,
  reactHooks.configs.flat.recommended,
  // Only matters for the React Compiler, which isn't used
  { rules: { 'react-hooks/incompatible-library': 'off' } },
  // The GraphQL types are generated
  { ignores: ['**/*.{mjs,cjs,js,d.ts,d.mts}', 'src/graphql/types/**'] },
  {
    files: ['**/*.story.tsx'],
    rules: { 'no-console': 'off' },
  },
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: process.cwd(),
        project: ['./tsconfig.json'],
      },
    },
  }
);
