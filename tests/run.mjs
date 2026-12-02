import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

mkdirSync('.test-dist', { recursive: true });

await build({
  entryPoints: ['tests/core.test.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: '.test-dist/core.test.mjs',
  external: ['node:*'],
});

execFileSync(process.execPath, ['--test', '.test-dist/core.test.mjs'], {
  stdio: 'inherit',
});
