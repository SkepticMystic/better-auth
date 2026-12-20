---
"better-auth": patch
---

`auth.handler` and dynamic-`baseURL` calls now copy the auth context with a plain object spread instead of a property-descriptor copy, saving about 10 KB of allocation per request.
