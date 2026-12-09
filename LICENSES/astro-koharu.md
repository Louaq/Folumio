# astro-koharu integrations

Source: https://github.com/cosZone/astro-koharu

Pinned player revision: `329ce55513a8057708c93c11c5b8c096680ad83c`

The adapted source is distributed under [AGPL-3.0](AGPL-3.0.txt). Folumio's MIT license does not replace the upstream license for the adapted source.

The adapted player uses components and playback logic in [controls/music](../src/components/controls/music/), the [player styles](../src/styles/music/) and the [Meting adapter](../src/utils/meting.ts). The [class name helper](../src/utils/class-names.ts) and [Chinese player messages](../src/i18n/languages/zh_CN.ts) are also adapted from upstream.

Folumio supplies the [floating toolbar entry](../src/components/controls/FloatingMusic.astro), [theme styles](../src/styles/music.css), [playlist and audio source adapter](../src/utils/music-source.ts) and [player configuration](../src/config/musicConfig.ts). Icons are bundled locally. The player displays the configured playlist title above the track list.

The [desktop profile](../src/components/widget/Profile.astro) adapts the profile markup in [HomeInfo.astro](https://github.com/cosZone/astro-koharu/blob/main/src/components/layout/HomeInfo.astro) (blob `2ccafc6591dd8d8af539af00bf3e13f96b8a5e11`) and its rules in [sider.css](https://github.com/cosZone/astro-koharu/blob/main/src/styles/components/sider.css) (blob `2236b5b7416fe0d0f668d7b1fe49cacd9356b009`). Folumio supplies profile data, statistics, social links, and theme colors.

The [social tiles](../src/components/widget/Social.astro) adapt [Social.astro](https://github.com/cosZone/astro-koharu/blob/main/src/components/layout/Social.astro) (blob `9ac1cee93eefc71ce3d6d8e670c1b045869de4ae`). Folumio supplies link behavior and supports its existing local SVG icons through CSS masks.
