import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';

// For maintained, trusted source only. vm is used to inspect metadata, not as a security sandbox.
export function makeManifest(repository, commit, entries) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository) || !/^[a-f0-9]{40}$/.test(commit)) throw Error('Invalid repository/commit');
  const seen = new Set();
  const plugins = entries.map(({ id, name, path, source }) => {
    if (!/^[a-z][a-z0-9-]{0,63}$/.test(id) || seen.has(id)) throw Error('Invalid/duplicate ID');
    if (!/^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.js$/.test(path)) throw Error('Unsafe source path');
    seen.add(id);
    const context = {};
    runInNewContext(source, context, { timeout: 1000 });
    const plugin = context.plugin;
    if (!plugin || plugin.key !== id || plugin.apiVersion !== 1 || typeof plugin.request !== 'function' || typeof plugin.parse !== 'function') throw Error('Invalid plugin contract');
    if (!/^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.test(plugin.version) || plugin.version.split('.').some(n => Number(n) > 2147483647)) throw Error('Invalid version');
    return { id, name, version: plugin.version, apiVersion: plugin.apiVersion,
      url: `https://raw.githubusercontent.com/${repository}/${commit}/${path}`,
      sha256: createHash('sha256').update(source, 'utf8').digest('hex') };
  });
  return { schemaVersion: 1, plugins };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repository = process.argv[2];
  const commit = process.argv[3] || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const entries = [{ id: 'cms', name: 'CMS adapter', path: 'cms.js' },
    { id: 'update-probe', name: 'Update diagnostic (not a content source)', path: 'diagnostics/update-probe.js' }]
    .map(entry => ({ ...entry, source: execFileSync('git', ['show', `${commit}:${entry.path}`], { encoding: 'utf8' }) }));
  const manifest = makeManifest(repository, commit, entries);
  writeFileSync('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Generated ${manifest.plugins.length} entries pinned to ${commit}`);
}
