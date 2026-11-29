# Campus Fair API — Authorization & Error Standard (Day 62)

- 404 Not Found: Resource missing or caller cannot view/access it (prevents ID enumeration).
- 403 Forbidden: Caller lacks role or action is disallowed by resource state.
- Token Role Snapshot: Access token carries role snapshot until refresh/re-issue.
