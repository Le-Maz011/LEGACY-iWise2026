# server/utils folder

This folder holds small helpers that more than one route file can use.

## `share.js`

It exports `parseShareBasisPoints(value)`.

- A share is a percentage. The code stores shares as whole numbers ("basis points") so math is exact. 1% = 100 basis points, so 0.07% = 7 basis points and 100% = 10000 basis points.
- The function accepts numbers or text with up to two decimals.
- It returns the integer, or `null` when the value is invalid (zero, negative, over 100%, too many decimals, scientific notation like `1e-2`, or not a number).
- Route files use it before saving a share and before comparing totals with 100%.

## Note

If you add a helper here, keep it small, pure (same input gives same output) and add a test in `scripts/security-regression-check.js` when it protects an important rule.
