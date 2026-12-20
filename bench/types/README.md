# Type-check benchmark

Measures what the published declaration files (`dist/*.d.mts`) cost the
TypeScript checker in a user project, and checks that a change leaves the
public types identical.

This package depends on the workspace packages with `workspace:*`, so the
fixtures resolve `better-auth`, `@better-auth/*` through each package's
`exports` `types` entries, i.e. the built `.d.mts` files users get (no
`dev-source` condition).

## Fixtures

Each directory in `fixtures/` has an `index.ts` exporting `auth` and
`authClient`, plus a few server and client call sites, and its own
`tsconfig.json` (extends `tsconfig.fixture.json`).

| fixture | contents |
| --- | --- |
| `minimal` | email and password only |
| `heavy` | organization (teams, dynamic access control, custom roles), admin (custom access control), twoFactor, username, magicLink, emailOTP, phoneNumber, jwt, bearer, multiSession, customSession, openAPI, anonymous, apiKey, passkey, oauthProvider, user and session additional fields; ~30 server and ~30 client call sites |
| `plugin-*` | a single plugin: organization, admin, api-key, oauth-provider (+ jwt), two-factor |
| `edge` | a custom plugin whose endpoints hit every branch of client/server route inference (`isAction: false`, `scope: "http" \| "server"`, server-only, error schema, path params, union body, optional query), generic OAuth providers, `$InferAuth` and `fetchOptions.throw` |

## Measuring

```sh
pnpm install && pnpm build
pnpm typecheck            # only needed before --repo (see below)
node bench/types/scripts/measure.mjs [--only heavy,minimal] [--json out.json] [--repo] [--snapshot name] [--runs 3]
```

Reported per fixture: `Instantiations`, `Types`, `Symbols` and `Memory used`
from `tsc --extendedDiagnostics`. The counts are deterministic and the script
fails if they differ across runs; memory is the median of the runs. Wall
time is deliberately not reported: it is too noisy to be evidence.

`--repo` also measures repo projects (always with `--noEmit --incremental false`):

- `repo:better-auth`: `packages/better-auth/tsconfig.json`
- `repo:organization-tests`: the organization plugin sources and tests (`repo/tsconfig.organization.json`)
- `repo:oauth-provider`: `packages/oauth-provider/tsconfig.json`. It reads
  better-auth through project-reference outputs, so run `pnpm typecheck` on the
  same ref first or the number is stale.

`--snapshot <name>` measures the fixtures against a saved build (below).

## Identity check

```sh
# on the base ref, after pnpm build
node bench/types/identity/snapshot.mjs base
node bench/types/identity/snapshot.mjs base2   # a second copy of the same build
# on the candidate ref, after pnpm build
node bench/types/identity/snapshot.mjs candidate
node bench/types/identity/identity.mjs base candidate --control base2 [--only heavy] [--json out.json]
```

`snapshot.mjs` copies every workspace package's `package.json` and `dist`
into `identity/.snapshots/<name>/node_modules` (third-party dependencies are
symlinked to the pnpm store) together with a copy of the fixtures.

`identity.mjs` generates, per fixture, an assertion file importing the base
and candidate fixture and checks, for each target, both mutual
assignability and exact equality
`Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false`.
Targets (enumerated from the base types with the compiler API):

- `typeof auth`, `auth.options`, `auth.$context`, `typeof auth.api`
- every `auth.api` endpoint, its `Parameters` and `ReturnType`
- every `auth.$Infer` key
- `typeof authClient`, every `authClient.$Infer` key, and every client action
  (nested paths included) with its `Parameters` and `ReturnType`

`Equals` can give false negatives across two copies of identical
declarations, so the same assertions are run for `base` vs `base2` as a
control; only candidate failures the control does not have count. Control
results are cached in `identity/.cache`. Assertions that must be skipped can
be listed per fixture in `identity/exclusions.json` (currently none).

## Spot checks

```sh
node bench/types/scripts/hover.mjs <snapshot> <fixture> "keyof typeof authClient.oauth2"
```

prints `checker.typeToString` with `NoTruncation` for each type expression.
