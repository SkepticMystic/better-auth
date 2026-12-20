# better-auth perf branches: verification results

## Environment
```
Node v26.15.1, pnpm 12.23.0, Linux 4 cpu/15GB
Databases up (docker compose at base): postgres(+kysely,kysely2,prisma), mysql(+kysely,prisma), mssql, mongodb, redis - all healthy
Base: 9ab3f9a48 (upstream main)
```

Suites column = pass/fail/skip per suite on ref vs base (ref | base). "NEW" = fails on ref, did not fail on base.

| ref | sha | build | suites ref (p/f/s) vs base | NEW failures | typecheck NEW | biome | cspell | e2e NEW |
|---|---|---|---|---|---|---|---|---|
| base | 9ab3f9a48 | 0 | suite:api-key: 218/0/0 vs 218/0/0<br>suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:cimd: 347/1/0 vs 347/1/0<br>suite:cli: 451/0/1 vs 451/0/1<br>suite:core: 1008/0/0 vs 1008/0/0<br>suite:drizzle-adapter: 71/0/0 vs 71/0/0<br>suite:electron: 97/0/0 vs 97/0/0<br>suite:expo: 134/0/0 vs 134/0/0<br>suite:i18n: 18/0/0 vs 18/0/0<br>suite:kysely-adapter: 68/0/0 vs 68/0/0<br>suite:mcp: 103/0/0 vs 103/0/0<br>suite:memory-adapter: 27/0/0 vs 27/0/0<br>suite:mongo-adapter: 41/0/0 vs 41/0/0<br>suite:oauth-provider: 1378/0/0 vs 1378/0/0<br>suite:passkey: 95/0/0 vs 95/0/0<br>suite:prisma-adapter: 41/0/0 vs 41/0/0<br>suite:redis-storage: 15/0/0 vs 15/0/0<br>suite:release-tooling: 258/1/0 vs 258/1/0<br>suite:scim: 353/0/0 vs 353/0/0<br>suite:sso: 682/0/0 vs 682/0/0<br>suite:stripe: 199/0/0 vs 199/0/0<br>suite:test-utils: 3/0/0 vs 3/0/0 | 0 | 0 (tsc exit 2) | n/a | n/a | 0 (e2e ran) |
| pr-12915 | 88583e781 | 0 | suite:better-auth: 3275/6/1 vs 3442/6/0<br>suite:core: 931/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| pr-12915+base | b606471b7 | 0 | suite:better-auth: 3448/6/0 vs 3442/6/0<br>suite:core: 1008/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| adapter-debug-log | 93162e9d0 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:core: 1009/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 2) | 0 | 0 | 0 (e2e ran) |
| adapter-output-keys | f3319c079 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:core: 1008/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 2) | 0 | 0 | 0 (e2e ran) |
| api-key-usage-write | a6ea75443 | 0 | suite:api-key: 222/0/0 vs 218/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| auth-middleware-use | cddaff773 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:core: 1010/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| chunked-cookie-precheck | d7d0d2306 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| client-error-split | b9b640efb | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:core: 1008/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| context-clone | b68f85b24 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| delete-skip-read | 646c22860 | 0 | suite:better-auth: 3443/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 2) | 0 | 0 | 0 (e2e ran) |
| filter-output-fields | 99ab1e297 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0<br>suite:core: 1011/0/0 vs 1008/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| hook-matchers | 666782993 | 0 | suite:better-auth: 3443/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| jwe-key-cache | 87618d7a3 | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| jwt-key-cache | 5d39556b5 | 0 | suite:better-auth: 3446/6/0 vs 3442/6/0 | 0 | 1 (tsc exit 2) | 0 | 0 | 0 (not run) |
| lazy-kysely-import | 2eccf469f | 0 | suite:better-auth: 3443/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| oauth-provider-jwt-subpath | ba131a51b | 0 | suite:cimd: 347/1/0 vs 347/1/0<br>suite:oauth-provider: 1378/0/0 vs 1378/0/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| rate-limit-sweep | a307f6b3e | 0 | suite:better-auth: 3443/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| session-endpoint-reuse | 3886d3ecb | 0 | suite:better-auth: 3442/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |
| sign-out-skip-reads | d0e4468f2 | 0 | suite:better-auth: 3443/6/0 vs 3442/6/0 | 0 | 0 (tsc exit 0) | 0 | 0 | 0 (not run) |

(build/biome/cspell columns are exit codes; 0 = ok)

## Base summary

- suite:api-key: pass/fail/skip 218/0/0 (exit 0)
- suite:better-auth: pass/fail/skip 3442/6/0 (exit 1)
- suite:cimd: pass/fail/skip 347/1/0 (exit 1)
- suite:cli: pass/fail/skip 451/0/1 (exit 0)
- suite:core: pass/fail/skip 1008/0/0 (exit 0)
- suite:drizzle-adapter: pass/fail/skip 71/0/0 (exit 0)
- suite:electron: pass/fail/skip 97/0/0 (exit 0)
- suite:expo: pass/fail/skip 134/0/0 (exit 0)
- suite:i18n: pass/fail/skip 18/0/0 (exit 0)
- suite:kysely-adapter: pass/fail/skip 68/0/0 (exit 0)
- suite:mcp: pass/fail/skip 103/0/0 (exit 0)
- suite:memory-adapter: pass/fail/skip 27/0/0 (exit 0)
- suite:mongo-adapter: pass/fail/skip 41/0/0 (exit 0)
- suite:oauth-provider: pass/fail/skip 1378/0/0 (exit 0)
- suite:passkey: pass/fail/skip 95/0/0 (exit 0)
- suite:prisma-adapter: pass/fail/skip 41/0/0 (exit 0)
- suite:redis-storage: pass/fail/skip 15/0/0 (exit 0)
- suite:release-tooling: pass/fail/skip 258/1/0 (exit 1)
- suite:scim: pass/fail/skip 353/0/0 (exit 0)
- suite:sso: pass/fail/skip 682/0/0 (exit 0)
- suite:stripe: pass/fail/skip 199/0/0 (exit 0)
- suite:test-utils: pass/fail/skip 3/0/0 (exit 0)
- e2e:adapter-factory: pass/fail/skip 48/0/0 (exit 0)
- e2e:drizzle-adapter: pass/fail/skip 1473/0/3 (exit 0)
- e2e:drizzle-v2-relations-adapter: pass/fail/skip 1494/0/3 (exit 0)
- e2e:kysely-adapter: pass/fail/skip 3096/0/6 (exit 0)
- e2e:memory-adapter: pass/fail/skip 480/0/1 (exit 0)
- e2e:mongo-adapter: pass/fail/skip 375/0/1 (exit 0)
- e2e:prisma-adapter: pass/fail/skip 981/451/16 (exit 1)
- typecheck exit 2

## NEW failures (fail on ref, not on base)

### jwt-key-cache
- typecheck: packages/better-auth/src/plugins/jwt/rotation.test.ts: error TS2345: Argument of type 'Auth<{ secret: string; plugins: [{ id: "jwt"; version: string; options: NoInfer<{ adapter: { getJwks: () => Promise<Jwk[]>; createJwk: (data: Omit<Jwk, "id">) => Promise<{ id: string; createdAt: Date; expiresAt?: Date | undefined; alg?: "EdDSA" | "ES256" | "ES512" | "PS256" | "RS256" | undefined; publicKey: string; privateKey: string; crv?: "Ed25519" | "P-256" | "P-521" | undefined; }>; }; }>; init(ctx: AuthContext): { context: { sessionConfig: { cookieCacheSigner: CookieCacheSigner; updateAge: number; expiresIn: number; freshAge: number; cookieRefreshCache: false | { enabled: true; updateAge: number; }; }; }; } | undefined; endpoints: { getJwks: StrictEndpoint<string, { method: "GET"; metadata: { openapi: { operationId: string; description: string; responses: { "200": { description: string; content: { "application/json": { schema: { type: "object"; properties: { keys: { type: string; description: string; items: { type: string; properties: { kid: { type: string; description: string; }; kty: { type: string; description: string; }; alg: { type: string; description: string; }; use: { type: string; description: string; enum: string[]; nullable: boolean; }; n: { type: string; description: string; nullable: boolean; }; e: { type: string; description: string; nullable: boolean; }; crv: { type: string; description: string; nullable: boolean; }; x: { type: string; description: string; nullable: boolean; }; y: { type: string; description: string; nullable: boolean; }; }; required: string[]; }; }; }; required: string[]; }; }; }; }; }; }; }; }, JSONWebKeySet>; getToken: StrictEndpoint<"/token", { method: "GET"; requireHeaders: true; use: Middleware<MiddlewareOptions, (inputContext: MiddlewareInputContext<MiddlewareOptions>) => Promise<{ session: { session: Record<string, any> & { id: string; createdAt: Date; updatedAt: Date; userId: string; expiresAt: Date; token: string; ipAddress?: string | null | undefined; userAgent?: string | null | undefined; }; user: Record<string, any> & { id: string; createdAt: Date; updatedAt: Date; email: string; emailVerified: boolean; name: string; image?: string | null | undefined; }; }; }>>[]; metadata: { openapi: { operationId: string; description: string; responses: { 200: { description: string; content: { "application/json": { schema: { type: "object"; properties: { token: { type: string; }; }; }; }; }; }; }; }; }; }, { token: string; }>; signJWT: StrictEndpoint<string, { method: "POST"; metadata: { $Infer: { body: { payload: JWTPayload; overrideOptions?: JwtOptions | undefined; }; }; }; body: ZodObject<{ payload: ZodRecord<ZodString, ZodAny>; overrideOptions: ZodOptional<ZodRecord<ZodString, ZodAny>>; }, $strip>; }, { token: string; }>; verifyJWT: StrictEndpoint<string, { method: "POST"; metadata: { $Infer: { body: { token: string; issuer?: string | undefined; }; response: { payload: { [key: string]: any; sub: string; aud: string; } | null; }; }; }; body: ZodObject<{ token: ZodString; issuer: ZodOptional<ZodString>; }, $strip>; }, { payload: (JWTPayload & Required<Pick<JWTPayload, "sub" | "aud">>) | null; }>; }; hooks: { after: { matcher(context: HookEndpointContext): boolean; handler: Middleware<MiddlewareOptions, (inputContext: MiddlewareInputContext<MiddlewareOptions>) => Promise<void>>; }[]; }; schema: { jwks: { fields: { publicKey: { type: "string"; required: true; }; privateKey: { type: "string"; required: true; }; createdAt: { type: "date"; required: true; }; expiresAt: { type: "date"; required: false; }; alg: { type: "string"; required: false; }; crv: { type: "string"; required: false; }; }; }; }; }]; }>' is not assignable to parameter of type 'Auth<{ plugins: [{ id: "jwt"; version: string; options: NoInfer<{ adapter: { getJwks: () => Promise<Jwk[]>; createJwk: (data: Omit<Jwk, "id">) => Promise<{ id: string; createdAt: Date; expiresAt?: Date | undefined; alg?: "EdDSA" | "ES256" | "ES512" | "PS256" | "RS256" | undefined; publicKey: string; privateKey: string; crv?: "Ed25519" | "P-256" | "P-521" | undefined; }>; }; }>; init(ctx: AuthContext): { context: { sessionConfig: { cookieCacheSigner: CookieCacheSigner; updateAge: number; expiresIn: number; freshAge: number; cookieRefreshCache: false | { enabled: true; updateAge: number; }; }; }; } | undefined; endpoints: { getJwks: StrictEndpoint<string, { method: "GET"; metadata: { openapi: { operationId: string; description: string; responses: { "200": { description: string; content: { "application/json": { schema: { type: "object"; properties: { keys: { type: string; description: string; items: { type: string; properties: { kid: { type: string; description: string; }; kty: { type: string; description: string; }; alg: { type: string; description: string; }; use: { type: string; description: string; enum: string[]; nullable: boolean; }; n: { type: string; description: string; nullable: boolean; }; e: { type: string; description: string; nullable: boolean; }; crv: { type: string; description: string; nullable: boolean; }; x: { type: string; description: string; nullable: boolean; }; y: { type: string; description: string; nullable: boolean; }; }; required: string[]; }; }; }; required: string[]; }; }; }; }; }; }; }; }, JSONWebKeySet>; getToken: StrictEndpoint<"/token", { method: "GET"; requireHeaders: true; use: Middleware<MiddlewareOptions, (inputContext: MiddlewareInputContext<MiddlewareOptions>) => Promise<{ session: { session: Record<string, any> & { id: string; createdAt: Date; updatedAt: Date; userId: string; expiresAt: Date; token: string; ipAddress?: string | null | undefined; userAgent?: string | null | undefined; }; user: Record<string, any> & { id: string; createdAt: Date; updatedAt: Date; email: string; emailVerified: boolean; name: string; image?: string | null | undefined; }; }; }>>[]; metadata: { openapi: { operationId: string; description: string; responses: { 200: { description: string; content: { "application/json": { schema: { type: "object"; properties: { token: { type: string; }; }; }; }; }; }; }; }; }; }, { token: string; }>; signJWT: StrictEndpoint<string, { method: "POST"; metadata: { $Infer: { body: { payload: JWTPayload; overrideOptions?: JwtOptions | undefined; }; }; }; body: ZodObject<{ payload: ZodRecord<ZodString, ZodAny>; overrideOptions: ZodOptional<ZodRecord<ZodString, ZodAny>>; }, $strip>; }, { token: string; }>; verifyJWT: StrictEndpoint<string, { method: "POST"; metadata: { $Infer: { body: { token: string; issuer?: string | undefined; }; response: { payload: { [key: string]: any; sub: string; aud: string; } | null; }; }; }; body: ZodObject<{ token: ZodString; issuer: ZodOptional<ZodString>; }, $strip>; }, { payload: (JWTPayload & Required<Pick<JWTPayload, "sub" | "aud">>) | null; }>; }; hooks: { after: { matcher(context: HookEndpointContext): boolean; handler: Middleware<MiddlewareOptions, (inputContext: MiddlewareInputContext<MiddlewareOptions>) => Promise<void>>; }[]; }; schema: { jwks: { fields: { publicKey: { type: "string"; required: true; }; privateKey: { type: "string"; required: true; }; createdAt: { type: "date"; required: true; }; expiresAt: { type: "date"; required: false; }; alg: { type: "string"; required: false; }; crv: { type: "string"; required: false; }; }; }; }; }]; }>'.

