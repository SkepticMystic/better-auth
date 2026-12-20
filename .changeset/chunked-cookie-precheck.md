---
"better-auth": patch
---

`getSession` no longer parses the request's Cookie header a second time when it carries no session cache cookie.
