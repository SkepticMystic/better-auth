---
"better-auth": patch
"@better-auth/oauth-provider": patch
---

Make `twoFactorClient`, `jwtClient` and `oauthProviderClient` cheaper to type-check by giving their server plugin types concrete options.
