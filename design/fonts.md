# Fonts

Fraunces and Manrope are self-hosted from `@fontsource-variable` (Latin subset, copied in `eleventy.config.js`).

Acholi and Luganda use the letters **Ŋ ŋ** (U+014A, U+014B), which are not in the Latin subset. Instead of loading the
full Latin Extended files (15–60 KB each), three tiny files with only those two letters live in `src/public/fonts/`
and are declared with `unicode-range: U+014A-014B` in `src/assets/scss/base/_fonts.scss`, so browsers download them
only on pages that contain Ŋ or ŋ.

Re-create them (for example after updating the font packages, or to add more letters to the range):

```sh
pip install fonttools brotli
for f in "fraunces/files/fraunces-latin-ext-opsz-normal:fraunces-eng-opsz-normal" \
         "fraunces/files/fraunces-latin-ext-wght-italic:fraunces-eng-wght-italic" \
         "manrope/files/manrope-latin-ext-wght-normal:manrope-eng-wght-normal"; do
  pyftsubset node_modules/@fontsource-variable/${f%%:*}.woff2 --unicodes="U+014A-014B" \
    --flavor=woff2 --layout-features='*' --output-file=src/public/fonts/${f##*:}.woff2
done
```

If a new language needs other letters, add their code points to `--unicodes` and to the three `unicode-range` lines.
