---
"@better-auth/core": patch
---

Browser clients created with `createAuthClient` add about 1 KB less (gzip) to bundles, because the server-side `APIError` class is no longer included.
