import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
function load(path) {
  const context = {};
  runInNewContext(readFileSync(resolve(root, path), 'utf8'), context, { timeout: 1000 });
  return context.plugin;
}
test('CMS maps original JSON to independent business data', () => {
  const plugin = load('cms.js');
  assert.equal(plugin.key, 'cms');
  assert.equal(plugin.request('search', { keyword: 'a&b' }).query.wd, 'a&b');
  assert.equal(plugin.request('browse', { page: 2 }).query.limit, '6');
  assert.equal(plugin.parse('categories', {}, '{"code":1,"class":[{"type_id":1,"type_name":"movie"}]}')[0].name, 'movie');
  assert.throws(() => plugin.parse('search', {}, '{"code":true,"list":[]}'));
});
test('diagnostic plugin makes downloaded version observable without content HTTP', () => {
  const plugin = load('diagnostics/update-probe.js');
  assert.equal(plugin.key, 'update-probe');
  assert.equal(plugin.request('categories').value[0].name, `remote-update-${plugin.version}`);
});
