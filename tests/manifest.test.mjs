import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateAgainstSchema } from '../scripts/manifest-validation.mjs';

const manifest = JSON.parse(readFileSync(new URL('../project.yaml', import.meta.url)));
const schema = JSON.parse(readFileSync(new URL('../scripts/project-manifest.schema.json', import.meta.url)));

test('template manifest conforms to v1', () => assert.equal(validateAgainstSchema(manifest, schema), manifest));
test('Hyper registration stays manual until the live integration is verified', () => assert.equal(manifest.hyper.auto_register, false));

for (const [name, change] of [
  ['missing identity', m => delete m.project.name],
  ['unknown secrets field', m => m.backend = { provider: 'supabase', service_role_key: 'forbidden' }],
  ['unsafe slug', m => m.project.slug = '../oops'],
  ['invalid backend type', m => m.backend = []],
  ['unknown version', m => m.schema_version = 2],
  ['wrong owner', m => m.repository.owner = 'another-owner'],
  ['invalid repository ID', m => m.repository.id = -1],
  ['invalid stage', m => m.project.stage = 'finished']
]) {
  test('rejects ' + name, () => {
    const copy = structuredClone(manifest);
    change(copy);
    assert.throws(() => validateAgainstSchema(copy, schema));
  });
}
