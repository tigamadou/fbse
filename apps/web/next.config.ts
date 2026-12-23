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
  experimental: { agentUpgrade: false },
};

export default config;
