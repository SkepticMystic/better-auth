---
"@better-auth/core": patch
---

Endpoints and middlewares built with `createAuthEndpoint` and `createAuthMiddleware` no longer run the two internal middlewares that only exist to type `ctx.context`, so every request allocates noticeably less.
