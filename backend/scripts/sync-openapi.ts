import { cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function resolvePath(...segments: string[]) {
  return join(__dirname, '..', '..', ...segments);
}

function main() {
  const source = resolvePath('..', 'specs', '001-build-mall-platform', 'contracts', 'openapi.yaml');
  const target = resolvePath('contracts', 'openapi.yaml');

  cpSync(source, target, { force: true });
  // eslint-disable-next-line no-console
  console.log(`OpenAPI 已同步到 ${target}`);
}

main();

