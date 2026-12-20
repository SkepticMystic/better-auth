---
"@better-auth/api-key": patch
---

Verifying an API key stored in the database now makes one fewer write (one instead of two for keys without a usage quota, two instead of three for keys with one), so each verification (and each request authenticated with an API key session) waits for one fewer database round trip.
