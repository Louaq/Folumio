# astro-koharu integrations

Source: https://github.com/cosZone/astro-koharu

Pinned player revision: `329ce55513a8057708c93c11c5b8c096680ad83c`

The imported code is licensed under AGPL-3.0; see [LICENSE](LICENSE). Original comments and source structure are retained. This directory is not covered by the host repository's MIT license.

The player directly uses upstream `GlobalBGMPlayer`, `PlayerPreview`, `PlayerPlaylist`, `MediaControls`, playback hooks, lyric parser, and the three upstream player stylesheets. `lib/utils.ts` and `hooks/useTranslation.ts` contain the required utility and Chinese translation excerpts.

Host adaptations (2026-11-07):

- Import aliases point into this vendor directory.
- The panel uses the existing floating toolbar, an isolated panel state, and the system reduced-motion preference.
- `src/utils/koharu-music-source.ts` maps `/music.json` to the upstream track format and resolves the `/ncm` audio API lazily after PoW session authentication; a 401 renews the session once.
- `useMediaPlayer` supports asynchronous audio URLs, ignores superseded track requests, skips missing tracks, and renews expired media URLs while preserving playback position.
- The local API has no lyric endpoint, so local tracks use an empty lyric field.
- The upstream Remix icons are bundled locally; no Iconify service request is needed.
- `src/styles/koharu-music.css` isolates upstream light/dark HSL theme tokens and positions the panel in this site's toolbar.

The existing local library supplies one playlist. Multiple upstream playlist tabs appear only when multiple groups are supplied; sample songs and groups from the upstream demo are not copied.

The desktop profile adapts the profile markup in [HomeInfo.astro](https://github.com/cosZone/astro-koharu/blob/main/src/components/layout/HomeInfo.astro) (blob `2ccafc6591dd8d8af539af00bf3e13f96b8a5e11`) and its rules in [sider.css](https://github.com/cosZone/astro-koharu/blob/main/src/styles/components/sider.css) (blob `2236b5b7416fe0d0f668d7b1fe49cacd9356b009`). Folumio supplies profile data, statistics, social links, and theme colors.

The social tiles adapt [Social.astro](https://github.com/cosZone/astro-koharu/blob/main/src/components/layout/Social.astro) (blob `9ac1cee93eefc71ce3d6d8e670c1b045869de4ae`). Folumio supplies link behavior and supports its existing local SVG icons through CSS masks.
