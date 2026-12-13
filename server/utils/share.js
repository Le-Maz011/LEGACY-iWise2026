"use strict";

// Parse a user-entered percentage as integer basis points to avoid float drift.
function parseShareBasisPoints(value) {
  const raw =
    typeof value === "number" && Number.isFinite(value)
      ? String(value)
      : typeof value === "string"
        ? value.trim()
        : "";
  if (!/^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/.test(raw)) return null;
  const [whole, fraction = ""] = raw.split(".");
  const basisPoints =
    Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  return basisPoints > 0 && basisPoints <= 10000 ? basisPoints : null;
}

module.exports = { parseShareBasisPoints };
