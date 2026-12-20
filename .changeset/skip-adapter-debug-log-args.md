---
"@better-auth/core": patch
---

Database adapter calls are cheaper when adapter debug logs are off (the default): the debug-log lines, including terminal color detection that reads environment variables, are no longer built only to be discarded.
