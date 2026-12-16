# server/middleware folder

This folder holds guards that run before route handlers or pages. A guard can stop a request when the user is not allowed to continue.

## `auth.js`

It exports four guards:

- `requireAuth` — for API routes. The user must be logged in and the session must still be current. Otherwise the answer is HTTP 401 JSON.
- `requireRole(...roles)` — for API routes. The user must be logged in, the session must be current, and the role must be in the given list. Otherwise HTTP 401 or 403 JSON.
- `requirePageAuth` — for HTML pages. A guest or stale session is sent to `login.html`.
- `requirePageRole(...roles)` — for HTML pages. The role must be in the list. Otherwise the browser is sent to the user's own home page (`admin.html` for admins, `dashboard.html` for others).

## Session version check

`sessionIsCurrent(req)` compares `session_version` in the database with `sessionVersion` saved in the session when the user logged in. When the user changes the password, the database value goes up by 1. Old sessions then fail this check on their next request.

## Note

Do not remove these checks. They are the real access control. Hiding menu links is only visual.
