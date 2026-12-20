---
"better-auth": patch
---

`signOut` no longer reads the session and the user's accounts when no configured provider supports provider logout, saving two database reads per sign-out.
