// Upstream: cosZone/astro-koharu, 329ce55513a8057708c93c11c5b8c096680ad83c.
// AGPL-3.0; modified 2026-11-07: imports adapted to local vendor directory.
/**
 * Meting API client — resolves music platform URLs to playable audio streams.
 *
 * Ported from Shoka player.js URL parsing + Meting API integration.
 * Supports NetEase Cloud Music and QQ Music.
 */

const DEFAULT_API = "https://163.hyc.moe/";
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export interface MetingSong {
	name: string;
	artist: string;
	url: string;
	pic: string;
	lrc: string;
}

interface CacheEntry {
	data: MetingSong[];
	timestamp: number;
}

function getCacheKey(server: string, type: string, id: string): string {
	return `meting:${server}:${type}:${id}`;
}

function getFromCache(key: string): MetingSong[] | null {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		const entry: CacheEntry = JSON.parse(raw);
		if (Date.now() - entry.timestamp > CACHE_TTL) {
			localStorage.removeItem(key);
			return null;
		}
		return entry.data;
	} catch {
		return null;
	}
}

function setCache(key: string, data: MetingSong[]): void {
	try {
		const entry: CacheEntry = { data, timestamp: Date.now() };
		localStorage.setItem(key, JSON.stringify(entry));
	} catch {
		// localStorage full or unavailable — non-critical, skip silently
	}
}

function isMetingSong(obj: unknown): obj is MetingSong {
	if (typeof obj !== "object" || obj === null) return false;
	const o = obj as Record<string, unknown>;
	return (
		typeof o.name === "string" &&
		typeof o.artist === "string" &&
		typeof o.url === "string"
	);
}

/** Some HTTPS Meting servers return HTTP links whose redirects fail browser CORS checks. */
function normalizeMediaUrls(songs: MetingSong[], apiUrl: URL): MetingSong[] {
	if (apiUrl.protocol !== "https:") return songs;

	const normalize = (source: string): string => {
		if (!source?.startsWith("http://")) return source;
		try {
			const url = new URL(source);
			if (url.host !== apiUrl.host) return source;
			url.protocol = "https:";
			return url.href;
		} catch {
			return source;
		}
	};

	return songs.map((song) => ({
		...song,
		url: normalize(song.url),
		pic: normalize(song.pic),
		lrc: normalize(song.lrc),
	}));
}

/** Fetch songs from Meting API for a single parsed URL. */
export async function fetchMeting(
	server: string,
	type: string,
	id: string,
	apiUrl?: string,
): Promise<MetingSong[]> {
	const url = new URL(apiUrl || DEFAULT_API);
	const cacheKey = getCacheKey(server, type, id);
	const cached = getFromCache(cacheKey);
	if (cached) return normalizeMediaUrls(cached, url);

	const params = new URLSearchParams({ server, type, id });
	url.search = params.toString();
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Meting API error: ${response.status}`);

	const data: unknown = await response.json();
	if (!Array.isArray(data)) return [];
	const songs = normalizeMediaUrls(data.filter(isMetingSong), url);
	if (songs.length > 0) setCache(cacheKey, songs);
	return songs;
}
