# Client bundle and server cold-start harness

Machine-independent measurements only (bytes, module counts, V8 allocation
counters, call counts). Wall-clock time is not used as evidence.

## Setup

```sh
pnpm install --frozen-lockfile && pnpm build   # from the repo root
bench/bundle-coldstart/setup.sh                # links workspace dist into ./node_modules
cd bench/bundle-coldstart
```

Results below were taken with Node 26.15.1 and pnpm 12.23.0 on commit
9ab3f9a48 (upstream main just after v1.7.31).

## Scripts

| script | what it measures |
| --- | --- |
| `node bundle.mjs [entry...]` | Bundles each `entries/*.js` with esbuild and rolldown (`minify`, platform browser, ESM; react/vue/svelte/solid external). Prints min/gzip -9/brotli q11 bytes; writes `out/bundle.json` with the per-input-module minified byte breakdown (esbuild metafile `bytesInOutput`) and any server-ish modules (zod, kysely, jose, noble, db/schema, crypto, better-call server code). |
| `node coldstart.mjs [scenario...]` | Runs `coldstart-child.mjs` in fresh processes (`RUNS`, default 5, median). `import:<spec>[+<spec>...]` measures `import()`; `init:minimal` / `init:large` measure imports, `betterAuth()`, `await auth.$context`, first `auth.api.getSession`, first and second `auth.handler`. Reports `v8.getHeapStatistics().total_allocated_bytes` deltas and modules/source bytes loaded (counted with a `module.registerHooks` load hook). `LIST_MODULES=1` (by size) or `LIST_MODULES=order` prints the files to stderr. |
| `node initcount.mjs [large\|minimal]` | V8 precise coverage call counts for init functions (endpoint creation, `toAuthEndpoints`, rou3 `addRoute`, zod `$constructor` init, table merges) per phase. Async functions are counted once per resumption. |
| `node initprof.mjs [ctor\|all]` + `node heapsum.mjs prof/init-*.heapprofile` | Sampling heap profile including collected objects; % of allocated bytes by function. |
| `node perreq.mjs [/path]`, `node routerprobe.mjs [large]` | Steady-state allocation per `auth.handler` request and per `router()` call. |
| `node smoke-sqlite.mjs` | Smoke test of a direct `node:sqlite` database (Kysely path, migrations, sign-up, session). |

To compare a branch: check it out, rebuild the touched packages
(`cd packages/<pkg> && pnpm build`), rerun the same command.

## Baseline (9ab3f9a48)

Browser bundles, esbuild minified bytes (rolldown within 3.5%):

| entry | min | gzip | brotli |
| --- | ---: | ---: | ---: |
| `better-auth/client` createAuthClient | 31680 | 11859 | 10603 |
| `better-auth/react` | 32150 | 12054 | 10781 |
| `better-auth/svelte` | 31684 | 11849 | 10629 |
| `better-auth/vue` | 32461 | 12160 | 10868 |
| react + 11 typical plugins | 63482 | 20830 | 18389 |
| one helper (`twoFactorClient`) from `client/plugins` | 1725 | 868 | 695 |
| type-only/bare import of `client/plugins` | 24 | 44 | 28 |

Server cold start: see `results/coldstart-base.txt`.
