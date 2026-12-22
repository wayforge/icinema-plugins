import test from 'node:test';
import assert from 'node:assert/strict';
import { makeManifest } from './release.mjs';

const code = "var plugin={key:'demo',apiVersion:1,version:'1.0.0',request:function(){},parse:function(){}};";
test('creates immutable URLs and body integrity for independently named plugins', () => {
  const manifest = makeManifest('wayforge/icinema-plugins', 'a'.repeat(40), [
    { id: 'demo', name: 'Demo', path: 'demo.js', source: code },
  ]);
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.plugins[0].version, '1.0.0');
  assert.equal(manifest.plugins[0].url, `https://raw.githubusercontent.com/wayforge/icinema-plugins/${'a'.repeat(40)}/demo.js`);
  assert.match(manifest.plugins[0].sha256, /^[a-f0-9]{64}$/);
});
test('rejects duplicate IDs, mismatched identity, unversioned URLs and unsafe paths', () => {
  const item = { id: 'demo', name: 'Demo', path: 'demo.js', source: code };
  for (const entries of [[item, item], [{ ...item, id: 'other' }], [{ ...item, path: '../demo.js' }]]) {
    assert.throws(() => makeManifest('wayforge/icinema-plugins', 'a'.repeat(40), entries));
  }
  assert.throws(() => makeManifest('wayforge/icinema-plugins', 'main', [item]));
});
