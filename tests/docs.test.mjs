import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const rootFiles = ['README.md', 'PROJECT.md', 'ARCHITECTURE.md', 'ROADMAP.md', 'AGENTS.md', 'CHANGELOG.md'];
const supportFiles = [
  'docs/NEW_PROJECT_SETUP.md',
  'docs/KEY_CONSIDERATIONS.md',
  'docs/SCOPE.md',
  'docs/ARCHITECTURE.md',
  'docs/ROADMAP.md',
  'docs/INTEGRATIONS.md',
  'docs/TASKS.md',
  'docs/FEATURES.md',
  'docs/APPROVALS.md',
  'docs/RELEASE_CHECKLIST.md',
  'docs/DECISIONS.md',
  'docs/CHANGELOG.md'
];

test('canonical and support documents exist', () => {
  for (const file of [...rootFiles, ...supportFiles]) assert.ok(existsSync(new URL('../' + file, import.meta.url)), file);
});

test('the setup guide requires a Hyper match before product work', () => {
  const guide = readFileSync(new URL('../docs/NEW_PROJECT_SETUP.md', import.meta.url), 'utf8');
  assert.match(guide, /Match Hyper before creating a record/);
  assert.match(guide, /repository ID/);
  assert.match(guide, /Do not merge an umbrella, a directory and an application/);
});

test('canonical guidance uses plain punctuation and guides AI work', () => {
  const files = [...rootFiles, 'docs/NEW_PROJECT_SETUP.md', 'docs/KEY_CONSIDERATIONS.md'];
  for (const file of files) {
    const text = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.ok(!text.includes('\u2014'), file + ' contains an em dash');
  }
  const agents = readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8');
  assert.match(agents, /plain Australian English/);
  assert.match(agents, /Do not use em dashes/);
});
