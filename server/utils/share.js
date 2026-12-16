"use strict"; // Turn on strict mode. JavaScript stops on common mistakes.

// Parse a user-entered percentage as integer basis points to avoid float drift.
// Basis points are a fixed-point unit: 1% = 100 basis points, so 12.5% = 1250.
function parseShareBasisPoints(value) {
  // Accept a number or a string. Turn it into a clean text value first.
  const raw =
    typeof value === "number" && Number.isFinite(value) // Is it a real, finite number?
      ? String(value) // Yes: turn the number into text.
      : typeof value === "string" // No: is it text?
        ? value.trim() // Yes: remove spaces at the start and end.
        : ""; // No: use empty text. The test below will fail.
  // Only allow 1 to 3 digits before the dot and 0 to 2 digits after the dot.
  // This also rejects negative numbers, more than 2 decimals and text like "1e2".
  if (!/^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/.test(raw)) return null; // Bad format: return null.
  // Split the text into the whole part and the fraction part after the dot.
  const [whole, fraction = ""] = raw.split(".");
  // Convert to basis points: whole * 100 plus the first two fraction digits.
  // (fraction + "00").slice(0, 2) makes "5" become "50" and "25" stay "25".
  const basisPoints =
    Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  // The value must be more than 0 and not more than 100% (10000 basis points).
  // Return the number, or null when the value is not valid.
  return basisPoints > 0 && basisPoints <= 10000 ? basisPoints : null;
}

module.exports = { parseShareBasisPoints }; // Export the function so other files can use it.
