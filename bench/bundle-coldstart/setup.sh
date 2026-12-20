#!/usr/bin/env bash
# cspell:ignore esbuild
# Links the workspace packages (their built dist, via the "default" export
# condition) into ./node_modules so entries resolve exactly as users get them.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../.." && pwd)"
mkdir -p "$here/node_modules/@better-auth"
ln -sfn "$root/packages/better-auth" "$here/node_modules/better-auth"
for p in core passkey api-key oauth-provider sso stripe cimd; do ln -sfn "$root/packages/$p" "$here/node_modules/@better-auth/$p"; done
ln -sfn "$(ls -d "$root"/node_modules/.pnpm/rolldown@*/node_modules/rolldown | head -1)" "$here/node_modules/rolldown"
ln -sfn "$(ls -d "$root"/node_modules/.pnpm/esbuild@*/node_modules/esbuild | tail -1)" "$here/node_modules/esbuild"
ln -sfn "$root/packages/better-auth/node_modules/@opentelemetry" "$here/node_modules/@opentelemetry"
mkdir -p "$here/out" "$here/prof"
