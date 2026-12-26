# Folumio Round

Derived from the Regular and Bold TrueType fonts in the [ChillRoundF v3.200 release](https://github.com/Warren2060/ChillRound/releases/tag/v3.200).
The original copyright and SIL Open Font License 1.1 are retained in [LICENSE](LICENSE).

The WOFF2 subsets are generated offline from the original TTFs. FontTools 4.58.5
renames the internal family, full, unique and PostScript names before
cn-font-split 8.0.0 splits each weight with its default character grouping.
Both weights use the family `Folumio Round`. The subset filenames use
`[hash:16].[ext]`, and `result.css` uses relative paths to `subsets/400/` and
`subsets/700/`, with `unicode-range` and `font-display: swap`.

Astro serves these same files in development and copies them from `public` for
deployment. To update the font, regenerate both weights and replace the WOFF2
subsets and `result.css` together.
