# astro-koharu table of contents

The files below come from [cosZone/astro-koharu at 94ae3b76](https://github.com/cosZone/astro-koharu/tree/94ae3b76f72034f86fe5a828dcf7722c1bbd36ef)
and are licensed under [AGPL-3.0](LICENSE).

- This directory's TSX files.
- `src/utils/post` files matching `use*.ts`, `motion-*.ts`, and `toc*.ts`, plus
  `heading-scroll-lock.ts` and `petal.ts`.
- `src/styles/toc.css`.

Folumio patched `useTocGlide.ts` to follow reading progress from the current row's
knot without spring animation, and
`useHeadingTree.ts` to exclude Folumio's permalink from directory labels.
The `motion-types.ts` file contains only the upstream motion types used here.

Folumio supplies the article layout, theme colors, translated labels, drawer state,
and local import paths.
