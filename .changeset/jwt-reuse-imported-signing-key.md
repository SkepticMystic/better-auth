---
"better-auth": patch
---

The JWT plugin now reuses the signing key it decrypted and imported, instead of decrypting and importing it again for every token it signs, including the `set-auth-jwt` header on each session check.
