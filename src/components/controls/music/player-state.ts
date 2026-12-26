// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to Folumio.
export type PlayMode = "order" | "random" | "loop";

const STORAGE_KEY_MODE = "audio-player-mode";
const STORAGE_KEY_VOLUME = "audio-player-volume";

export const defaultPreferences = { mode: "order" as PlayMode, volume: 0.7 };

export function readPlayerPreferences() {
	try {
		const mode = localStorage.getItem(STORAGE_KEY_MODE);
		const volume = Number.parseFloat(localStorage.getItem(STORAGE_KEY_VOLUME) ?? "");
		return {
			mode: mode === "order" || mode === "random" || mode === "loop" ? mode : defaultPreferences.mode,
			volume: volume >= 0 && volume <= 1 ? volume : defaultPreferences.volume,
		};
	} catch {
		return defaultPreferences;
	}
}

function storePreference(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Playback continues if the browser blocks storage.
	}
}

export function setStoredMode(mode: PlayMode): void {
	storePreference(STORAGE_KEY_MODE, mode);
}

export function setStoredVolume(volume: number): void {
	storePreference(STORAGE_KEY_VOLUME, String(volume));
}
