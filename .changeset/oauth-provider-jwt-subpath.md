---
"@better-auth/oauth-provider": patch
"@better-auth/cimd": patch
---

Importing `@better-auth/oauth-provider` or `@better-auth/cimd` no longer loads every built-in Better Auth plugin, so server start-up loads about 110 fewer modules.
