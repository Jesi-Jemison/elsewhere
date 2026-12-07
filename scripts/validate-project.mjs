import { readFileSync, existsSync } from 'node:fs';
import { validateAgainstSchema } from './manifest-validation.mjs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('project.yaml', root), 'utf8'));
const schema = JSON.parse(readFileSync(new URL('scripts/project-manifest.schema.json', root), 'utf8'));
validateAgainstSchema(manifest, schema);

const required = [
  'README.md', 'PROJECT.md', 'ARCHITECTURE.md', 'ROADMAP.md', 'AGENTS.md', 'CHANGELOG.md',
  'docs/NEW_PROJECT_SETUP.md', 'docs/KEY_CONSIDERATIONS.md',
  'docs/SCOPE.md', 'docs/ARCHITECTURE.md', 'docs/ROADMAP.md', 'docs/FEATURES.md',
  'docs/TASKS.md', 'docs/INTEGRATIONS.md', 'docs/PAGES.md', 'docs/ASSETS.md',
  'docs/APPROVALS.md', 'docs/RELEASE_CHECKLIST.md', 'docs/DECISIONS.md', 'docs/CHANGELOG.md'
];
for (const name of required) {
  if (!existsSync(new URL(name, root))) throw new Error('Missing document: ' + name);
}

const plainLanguageFiles = [
  'README.md', 'PROJECT.md', 'ARCHITECTURE.md', 'ROADMAP.md', 'AGENTS.md', 'CHANGELOG.md',
  'docs/NEW_PROJECT_SETUP.md', 'docs/KEY_CONSIDERATIONS.md'
];
for (const name of plainLanguageFiles) {
  const content = readFileSync(new URL(name, root), 'utf8');
  if (content.includes('\u2014')) throw new Error(name + ' must not use em dashes');
}

if (manifest.hyper.auto_register !== false) {
  throw new Error('Hyper auto-registration must remain disabled until live acceptance passes');
}
if (process.env.GITHUB_REPOSITORY && manifest.repository.name !== '__REPOSITORY__' &&
    manifest.repository.owner + '/' + manifest.repository.name !== process.env.GITHUB_REPOSITORY) {
  throw new Error('Manifest repository does not match this repository');
}
if (manifest.repository.name === '__REPOSITORY__') {
  console.warn('Template identity awaits initialisation. Register it in Hyper by following docs/NEW_PROJECT_SETUP.md.');
}
console.log('Manifest, canonical documents and language rules valid.');
