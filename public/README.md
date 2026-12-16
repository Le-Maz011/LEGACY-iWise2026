# public folder

This folder is the website that the browser sees. The server sends these files as static files.

## What is in this folder

- `*.html` — one HTML page per screen. Examples: `login.html`, `dashboard.html`, `assets.html`, `requests.html`, `transfers.html`, `documents.html`, `audit.html`, `profile.html`, `guide.html`, and the admin pages (`admin*.html`).
- `css/` — stylesheets. See `css/README.md`.
- `js/` — browser scripts. See `js/README.md`.
- `fonts/` — the Modam font files. See `fonts/README.md`.
- `car.jpg`, `house.jpg`, `photo.jpg` — image files used by some pages.

## How a page works

Each HTML page has the same shape:

1. `<head>` loads the stylesheets for that page.
2. `<body>` has the visible markup: sidebar, top bar, cards, forms and tables.
3. At the bottom, scripts load in this order:
   - `js/ui-enhancements.js` (with `defer`) — adds the shared top bar, language menu, theme switch and translations.
   - the page script, for example `js/assets.js` — loads data from the server and handles the forms.
   - `js/role-navigation.js` (with `defer`) on most pages — hides menu links that the current role cannot use.

## Important

- This folder is public. Never put private uploads, `.env` files or the database here. Uploaded documents go to `server/private-documents/`.
- A page is only "logged in" because the server checks the session. The HTML files are sent to the browser, so all real access checks must also exist on the server.
