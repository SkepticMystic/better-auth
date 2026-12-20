---
"better-auth": patch
---

Importing `better-auth` no longer loads Kysely unless you pass a database connection directly, so apps using an adapter such as Drizzle, Prisma, MongoDB or the memory adapter start faster and load about 275 fewer modules.
