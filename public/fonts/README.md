# public/fonts folder

This folder holds the Modam font family as `.ttf` files. There are eight weights: ExtraLight, Light, Regular, Medium, SemiBold, Bold, ExtraBold and Black.

## How they are used

- `public/css/ui-enhancements.css` defines `@font-face` rules for all weights and points to these files.
- The font is used for Persian and Arabic pages (`html:lang(fa)` and `html:lang(ar)`), so right-to-left text looks clean.
- Other languages keep the normal sans-serif font.

## Notes

- Fonts are binary files. Do not edit them as text.
- If you add a new weight, add a new `@font-face` rule in `ui-enhancements.css` too.
