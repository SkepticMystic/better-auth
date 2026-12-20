---
"better-auth": patch
---

The JWE cookie cache (the default for deployments without a database) and the account cookie now derive their encryption key once per secret, instead of on every request that reads or writes them.
