import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

// The build copies root folders into public/ unless they are excluded (concierge/build.mjs). Internal folders and
// documents must never be served.
test('internal folders and documents are not published', () => {
  assert.ok(existsSync('public/index.html'), 'run npm run build first');
  for (const path of ['public/tools', 'public/docs', 'public/tests', 'public/concierge', 'public/AGENTS.md', 'public/AUDIT_REPORT.md']) {
    assert.equal(existsSync(path), false, `${path} must not be published`);
  }
});
