import { readFile, rm } from "node:fs/promises";
import type { AstroIntegration } from "astro";

function normalizeHost(host: string) {
	return host.replace(/\/$/, "");
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * search.louaq.com 前面挂着一层反向代理（openresty）的 CC 防护：短时间内连续请求
 * 会被拦截并返回 403 + 一个 HTML 拦截页（注意不是 Meilisearch 自己返回的 JSON 错误）。
 * 这里对 403 做指数退避重试，避免整批文档静默丢失。
 */
async function meiliRequest(options: {
	url: string;
	method: "GET" | "POST" | "PATCH";
	adminKey: string;
	body?: unknown;
	/** 403（WAF 拦截）时的最大重试次数 */
	maxRetries?: number;
	logger?: { warn: (msg: string) => void };
}): Promise<Response> {
	const headers: Record<string, string> = {
		Authorization: `Bearer ${options.adminKey}`,
	};

	if (options.body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	const serialized =
		options.body !== undefined ? JSON.stringify(options.body) : undefined;
	const maxRetries = options.maxRetries ?? 5;

	let res!: Response;
	for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
		res = await fetch(options.url, {
			method: options.method,
			headers,
			body: serialized,
		});

		if (res.status !== 403 || attempt > maxRetries) return res;

		const wait = 3000 * attempt;
		options.logger?.warn(
			`Meilisearch request blocked by upstream WAF (403). Backing off ${wait / 1000}s and retrying (${attempt}/${maxRetries}) ...`,
		);
		await sleep(wait);
	}
	return res;
}

async function waitForTask(options: {
	host: string;
	adminKey: string;
	taskUid: number;
	timeoutMs: number;
	logger: { warn: (message: string) => void };
}) {
	const { host, adminKey, taskUid, timeoutMs, logger } = options;
	const deadline = Date.now() + timeoutMs;

	while (Date.now() < deadline) {
		const res = await meiliRequest({
			url: `${host}/tasks/${taskUid}`,
			method: "GET",
			adminKey,
			logger,
		});
		if (!res.ok) {
			throw new Error(`Could not read Meilisearch task ${taskUid}: status=${res.status}`);
		}
		const task = await res.json();
		if (task.status === "succeeded") return;
		if (task.status === "failed" || task.status === "canceled") {
			throw new Error(
				`Meilisearch task ${taskUid} ${task.status}: ${task.error?.message ?? task.status}`,
			);
		}
		await sleep(1000);
	}
	throw new Error(`Timed out waiting Meilisearch task: ${taskUid}`);
}

async function listRemoteIds(options: {
	host: string;
	indexUid: string;
	adminKey: string;
}): Promise<string[]> {
	const { host, indexUid, adminKey } = options;
	const pageSize = 1000;
	const ids: string[] = [];
	let offset = 0;

	while (true) {
		const res = await meiliRequest({
			url: `${host}/indexes/${indexUid}/documents?limit=${pageSize}&offset=${offset}&fields=id`,
			method: "GET",
			adminKey,
		});
		if (!res.ok) throw new Error(`List documents failed: status=${res.status}`);

		const json = await res.json();
		for (const doc of json?.results ?? []) {
			if (typeof doc?.id === "string") ids.push(doc.id);
		}

		offset += pageSize;
		if (offset >= (json?.total ?? 0)) break;
		await sleep(500);
	}

	return ids;
}

/**
 * Meilisearch(=milisearch) 集成
 * 在构建完成后自动将索引数据上传到 Meilisearch（search.louaq.com）
 */
export default function meilisearch(): AstroIntegration {
	return {
		name: "meilisearch",
		hooks: {
			"astro:build:done": async ({ logger, dir }) => {
				const indexFile = new URL("./meilisearch.json", dir);

				// 索引文件只是构建期的中间产物：浏览器搜索走远端 Meilisearch 实例，
				// 没有任何前端代码 fetch 它。留在 dist 里等于白白部署 ~800KB 公开数据。
				const dropIndexFile = async () => {
					try {
						await rm(indexFile, { force: true });
						logger.info("Removed meilisearch.json from build output.");
					} catch (e) {
						logger.warn(
							`Failed to remove meilisearch.json: ${e instanceof Error ? e.message : String(e)}`,
						);
					}
				};

				const MEILISEARCH_HOST =
					process.env.MEILISEARCH_HOST ||
					process.env.PUBLIC_MEILISEARCH_HOST ||
					"https://search.louaq.com";
				const MEILISEARCH_ADMIN_KEY = process.env.MEILISEARCH_ADMIN_KEY;
				const MEILISEARCH_INDEX_NAME =
					process.env.MEILISEARCH_INDEX_NAME || "blog";

				// 没有 admin key 就跳过上传（只要 Meilisearch 端已有索引即可）
				if (!MEILISEARCH_ADMIN_KEY) {
					logger.warn(
						"Meilisearch admin key not configured. Skipping index upload.",
					);
					await dropIndexFile();
					return;
				}

				const host = normalizeHost(MEILISEARCH_HOST);
				const indexUrl = `${host}/indexes/${MEILISEARCH_INDEX_NAME}`;

				const runIndexTask = async (
					path: string,
					method: "POST" | "PATCH",
					body: unknown,
					timeoutMs = 60_000,
				) => {
					const res = await meiliRequest({
						url: `${indexUrl}/${path}`,
						method,
						adminKey: MEILISEARCH_ADMIN_KEY,
						body,
						logger,
					});
					if (!res.ok) {
						const detail = (await res.text()).slice(0, 500);
						throw new Error(`${method} ${path} failed: status=${res.status} body=${detail}`);
					}
					const { taskUid } = await res.json();
					if (typeof taskUid !== "number") {
						throw new Error(`${method} ${path} returned no taskUid`);
					}
					await waitForTask({ host, adminKey: MEILISEARCH_ADMIN_KEY, taskUid, timeoutMs, logger });
				};

				try {
					logger.info(`Reading data from: ${indexFile.pathname}`);
					const records: { id: string }[] = JSON.parse(await readFile(indexFile, "utf-8"));
					if (!Array.isArray(records)) throw new Error("Invalid data format: expected an array");

					const attributes = ["title", "description", "content", "tags", "category"];
					let settingsApplied = true;
					try {
						await runIndexTask("settings", "PATCH", {
							searchableAttributes: attributes,
							displayedAttributes: [...attributes, "url"],
							filterableAttributes: [],
						}, 30_000);
					} catch (error) {
						settingsApplied = false;
						logger.warn(`Meilisearch settings failed: ${error instanceof Error ? error.message : String(error)}`);
					}

					// Leave time between requests to avoid triggering the upstream WAF.
					const chunkSize = Number(process.env.MEILISEARCH_UPLOAD_CHUNK_SIZE || 40);
					const pauseMs = Number(process.env.MEILISEARCH_UPLOAD_PAUSE_MS || 1500);
					const batchCount = Math.ceil(records.length / chunkSize);
					let failedBatches = 0;

					for (let i = 0; i < records.length; i += chunkSize) {
						if (i > 0) await sleep(pauseMs);
						const batchNumber = i / chunkSize + 1;
						logger.info(`Uploading batch ${batchNumber} / ${batchCount} ...`);
						try {
							await runIndexTask("documents?primaryKey=id", "POST", records.slice(i, i + chunkSize));
						} catch (error) {
							failedBatches++;
							logger.warn(`Meilisearch batch ${batchNumber} failed: ${error instanceof Error ? error.message : String(error)}`);
						}
					}

					if (!settingsApplied || failedBatches > 0 || records.length === 0) {
						logger.warn("Skipping stale-document cleanup because index sync was incomplete or empty.");
						return;
					}

					const localIds = new Set(records.map(({ id }) => id));
					const remoteIds = await listRemoteIds({
						host,
						indexUid: MEILISEARCH_INDEX_NAME,
						adminKey: MEILISEARCH_ADMIN_KEY,
					});
					const staleIds = remoteIds.filter((id) => !localIds.has(id));
					if (staleIds.length > 0) {
						await runIndexTask("documents/delete-batch", "POST", staleIds);
						logger.info(`Deleted ${staleIds.length} stale Meilisearch document(s).`);
					}

					logger.info(`Uploaded ${records.length} records to Meilisearch: ${MEILISEARCH_INDEX_NAME}`);
				} catch (error) {
					logger.error(
						`✗ Meilisearch upload error: ${error instanceof Error ? error.message : String(error)}`,
					);
					// 不要让构建失败
				} finally {
					await dropIndexFile();
				}
			},
		},
	};
}
