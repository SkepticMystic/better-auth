---
"better-auth": patch
---

Sign-out, session revocation, account unlinking and user deletion no longer read the rows they are about to delete when no `delete` database hooks are registered for that table, saving one database query per delete call (deleting all of a user's sessions or accounts saves one query, not one per row). Without delete hooks, custom database adapters now receive `delete` for rows that may already be gone, which they must treat as a no-op, as the shared adapter test suite requires.
