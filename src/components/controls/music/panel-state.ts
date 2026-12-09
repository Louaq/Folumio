// Keep panel state shared between the floating toolbar and the player.
import { atom } from "nanostores";
export const $bgmPanelOpen = atom(false);
export const $bgmPlaying = atom(false);
export const closeBgmPanel = () => $bgmPanelOpen.set(false);
export const toggleBgmPanel = () => $bgmPanelOpen.set(!$bgmPanelOpen.get());
