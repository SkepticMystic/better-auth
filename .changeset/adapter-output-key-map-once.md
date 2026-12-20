---
"@better-auth/core": patch
---

Database reads allocate about 1 KB less per returned row: the adapter's output key mapping is resolved once instead of for every row and field.
