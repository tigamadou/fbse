import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  // Tout composant peut écrire « @use 'abstracts' as *; »
  sassOptions: { loadPaths: [path.join(import.meta.dirname, 'src/styles')] },
  // Playwright ouvre le site par http://proxy, que le serveur de développement refuserait
  allowedDevOrigins: ['proxy'],
  poweredByHeader: false,
  // Les consignes aux agents sont dans CLAUDE.md, à la racine
  agentRules: false,
  // « global-not-found » : la 404 des adresses sans route, rendue par le serveur malgré la racine « [langue] »
  experimental: { agentUpgrade: false, globalNotFound: true },
};

export default config;
