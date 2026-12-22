# iCinema maintained JS plugins

Public static plugin distribution for iCinema's independent Android source runtime. No backend or GitHub token is required by the app.

## Files and protocol

- `cms.js`: maintained CMS request/raw JSON adapter, protocol 1.
- `diagnostics/update-probe.js`: deterministic update test only, **not a video source**. The App does not register or execute it.
- `manifest.json`: independently versioned entries, immutable commit URLs and SHA-256 body integrity.
- `tools/`: dependency-free Node tests and manifest generation.

Each trusted script declares `plugin.key`, `apiVersion`, `version` (`x.y.z`), synchronous `request(operation,args)` and `parse(operation,args,body)`. The Android host owns HTTP, origin restriction, resource limits, cancellation and validation. No DOM or Promise scheduler is implied. Provider instance identity is separate from plugin identity.

## Publish

1. Edit the appropriate JS, increase its numeric `x.y.z` version (do not change an already published version's content).
2. Run `node --test tools/*.test.mjs`.
3. Commit and push the scripts first.
4. Run `node tools/release.mjs wayforge/icinema-plugins <script-commit-sha>`; it reads committed sources, not uncommitted working files.
5. Review `manifest.json`, commit and push it. The manifest can follow `main`; every executable URL is fixed to the script commit.

Manifest: `https://raw.githubusercontent.com/wayforge/icinema-plugins/main/manifest.json`.

GitHub caching/network availability can delay updates. The client keeps the last valid local version or its bundled fallback. Different plugin IDs update independently; unknown IDs are not automatically trusted or executed.

## Trust and bundled snapshots

This repository is public: **never commit credentials, access tokens, private keys or user data**. Only maintained trusted code belongs here. SHA-256 is integrity checking, not publisher authentication independent of GitHub. The configured HTTPS repository and its writers are the trust boundary; repository/account compromise is not protected by a separate signing system.

The Android repository keeps an offline bundled snapshot at `source-runtime-android/src/main/resources/plugins/cms.js`. To sync a future baseline, copy `cms.js` from a reviewed release commit into that resource and rerun the runtime tests. Builds never fetch executable code from the network. The initial 1.0.0 bundled baseline intentionally remains older than remote releases to prove downloading and activation. Release 1.0.1 established the initial catalog; 1.0.2 changes the CMS request limit from 5 to 6 and the diagnostic's returned label, demonstrating rule changes without rebuilding the APK.

Only this plugin source and release tooling are published here; Android App code, local data, and runtime native libraries are not included.
