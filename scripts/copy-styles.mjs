import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const distDir = resolve(process.cwd(), 'dist');
mkdirSync(distDir, { recursive: true });

const files = [
  ['src/styles/tokens.css', 'dist/tokens.css'],
  ['src/styles/nexora-ui.css', 'dist/nexora-ui.css'],
  ['src/styles/tailwind-preset.css', 'dist/tailwind-preset.css'],
];

for (const [src, dest] of files) {
  copyFileSync(resolve(process.cwd(), src), resolve(process.cwd(), dest));
}

console.log('[nexora-ui] Copied CSS artifacts to dist/');
