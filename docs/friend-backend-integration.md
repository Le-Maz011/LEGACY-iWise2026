<!-- This doc reviews the companion ZIP. It says what was copied, what was not copied and why. -->
# Companion ZIP integration review

## What was found

The companion archive shares the same project root and dependencies as LEGACY. Its meaningful source differences are limited to `public/dashboard.html`, `public/beneficiaries.html`, `public/transfers.html`, and `public/css/dashboard-role-fixes.css`. The shared `public/js/ui-enhancements.js` and `public/css/ui-enhancements.css` files are byte-for-byte the same as the LEGACY versions.

## Why the mockups were not copied verbatim

The companion dashboard includes fixed sample values such as four assets, three beneficiaries, a 72% readiness score, and a sample total value. Its beneficiary page includes a fixed 60% share and sample identity, and its transfer-rule summary contains fixed compliance/rule counts. These values are presentation placeholders, not values returned by the authenticated user's database records. Copying them into LEGACY would make the interface misleading and break the existing API-driven dashboard.

The companion stylesheet also hard-codes colors and page layout assumptions that conflict with LEGACY's shared theme system. Those styles were not layered over the existing pages. Instead, the current data-driven screens were retained and the requested theme, role, beneficiary-value, and editing behaviors were fixed directly.

## Animation review

The companion archive does not introduce a distinct animation library, animation asset directory, or new keyframe definitions. Its shared `ui-enhancements.js` and `ui-enhancements.css` contain the same LEGACY animation implementation. That shared motion system remains in place. Subtle entrance motion was extended to workspace and administrator cards, with a `prefers-reduced-motion` override.

## Integrated behavior

- Beneficiary asset values are calculated from the assigned share percentage.
- Owners can edit existing beneficiary allocations with server-side validation.
- Allocation edits are blocked while a related transfer request is active and cannot reduce an allocation below the amount already transferred.
- Beneficiaries can open their Beneficiaries page and see other beneficiaries sharing an assigned asset.
- Lawyer invitation creation now has a frontend submit handler that displays the activation token returned by the existing API.
- Administrator navigation now includes System Health and Admin Guide, while the unused Accounts navigation/table has been removed.
- Audit detail descriptions are localized for the supported interface languages.
