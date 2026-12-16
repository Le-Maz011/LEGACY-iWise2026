# public/css folder

Every CSS file in this folder styles one page or one shared layer. A page loads its own CSS first, then the shared CSS, then the fixes.

## Shared layers (loaded on almost every page)

- `style.css` — base styles for the landing page (`index.html`) and older login card styles.
- `dashboard.css` — main workspace layout: sidebar, top bar, cards, tables, footer.
- `sidebar.css` — shared sidebar styling for workspace pages.
- `workspace.css` — shared cards and forms for workspace pages such as `documents.html` and `audit.html`.
- `ui-enhancements.css` — shared look for all pages: floating top navigation, login layout, motion, right-to-left layout, light and dark themes, and the Modam font rules.
- `contrast-fixes.css` — color contrast fixes for light and dark theme. It loads last so it can override old colors.
- `role-complete-theme.css` — final theme layer. It makes all roles look the same and completes the light theme.

## Page styles

- `auth.css` — `login.html` and `activate.html`.
- `assets.css` — `assets.html`.
- `beneficiaries.css` — `beneficiaries.html` (and older dashboard sample styles at the end).
- `transfers.css` — `transfers.html`.
- `transfer-rules-clarity.css` — readable layout and light-theme rules for `transfers.html`.
- `create-transfer-rule.css` — `create-transfer-rule.html` (static mockup page).
- `requests.css` — `requests.html`.
- `documents.css`? No such file. Documents uses `workspace.css`.
- `profile.css` — `profile.html`.
- `admin-profile.css` — `admin-profile.html`.
- `dashboard-role-fixes.css` — the role-aware `dashboard.html` cards.
- `guide.css` — `guide.html`.
- `admin.css` — all admin pages (`admin.html`, `admin-health.html`, `admin-audit.html`, `admin-guide.html`, `admin-profile.html`).

## Notes

- Light theme rules start with `html[data-theme="light"]`. `ui-enhancements.js` sets that attribute when the user picks the light theme.
- `scripts/check-light-theme.js` checks that some light-theme rules stay in `ui-enhancements.css` and `transfer-rules-clarity.css`. Do not rename those selectors without updating the check.
- Some old blocks in `transfers.css` and `create-transfer-rule.css` are commented out or are plain words instead of selectors. They do nothing. They were left as they were.
