import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  globalIgnores(['.next/**', 'cache/**', 'couverture/**', 'e2e/resultats/**', 'next-env.d.ts', 'src/api/schema.d.ts']),
]);
