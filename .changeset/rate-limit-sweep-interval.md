---
"better-auth": patch
---

The in-memory rate limiter now sweeps expired entries at most once per second (and whenever it is over its 100,000-entry cap) instead of walking every stored client key on each request, so below the cap its per-request cost no longer grows with the number of active clients.
