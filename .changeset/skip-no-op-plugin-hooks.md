---
"better-auth": patch
---

The bearer, multi-session, one-time-token, last-login-method and JWT plugins no longer run their response hooks on requests where those hooks have nothing to do, which makes every request cheaper when these plugins are installed. Those requests no longer emit the hooks' tracing spans (`hook after <path> plugin:<id>`), and `lastLoginMethod`'s `customResolveMethod` is now called only for responses that set the session cookie.
