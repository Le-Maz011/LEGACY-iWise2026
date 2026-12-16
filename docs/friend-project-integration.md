<!-- This doc records what the teammate ZIP changed and how it was adapted to live data. -->
# Teammate ZIP integration notes

## What was in the companion ZIP

The two archives had the same 80 non-dependency project files. The companion archive differed in four files:

- `public/dashboard.html`
- `public/beneficiaries.html`
- `public/transfers.html`
- `public/css/dashboard-role-fixes.css`

It did not contain new backend routes, database migrations, image assets, or standalone animation files.

## What was integrated

- The dashboard's gold-accented hero treatment was adapted to the existing role-aware dashboard. Existing values remain loaded from `/api/dashboard`; the companion's example values were not copied.
- The companion's quick-action/card treatment was adapted to the existing `roleActions` links.
- The transfer-rule summary concept was added as a live summary for the selected asset. Safeguard count, beneficiary approval, lawyer verification, and cooling-off period are calculated from the actual rule controls loaded from the server.
- Gentle hover and reveal transitions were adapted to the existing LEGACY visual language. Reduced-motion preferences are respected.
- `role-complete-theme.css` is loaded last on every HTML page so legacy page styles cannot leave dark text/background combinations behind in light mode.

## What was intentionally not copied

- The companion dashboard fragment appeared before the document doctype and included hard-coded sample statistics. Copying it would have created duplicate dashboard markup and misleading figures.
- The companion beneficiary page contained a second `<body>`/`<main>` dashboard fragment and hard-coded sample names/shares. It was not copied.
- The companion transfer summary used fixed values such as a 100% compliance rate and fixed active/pending counts. Those values are not calculated by the backend, so they were replaced with real per-asset rule values.
- The companion CSS introduced white backgrounds while retaining several pale/dark-theme text colors, and contained fixed dark backgrounds. It was not copied wholesale.

## Code maintenance notes

- Keep role checks and API authorization in the server; hiding a navigation link is not a security boundary.
- Any new user-facing HTML or JavaScript message must be added to all eight non-English translation dictionaries and to `scripts/check-localization.js` when it is dynamically generated.
- When adding a new page surface, include its class in `public/css/role-complete-theme.css` and extend `scripts/check-light-theme.js`.
- The new summary must remain data-driven; do not replace it with fixed demo figures.
