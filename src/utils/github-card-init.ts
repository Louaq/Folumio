interface Repository {
	description: string | null;
	language: string | null;
	forks: number;
	stargazers_count: number;
	license: { spdx_id: string } | null;
	owner: { avatar_url: string };
}

const repositories = new Map<string, Promise<Repository>>();
const initializedCards = new WeakSet<HTMLElement>();
const compact = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1,
});

async function fetchRepository(repo: string): Promise<Repository> {
	const path = repo.split("/").map(encodeURIComponent).join("/");
	const response = await fetch(`https://api.github.com/repos/${path}`, {
		referrerPolicy: "no-referrer",
		signal: AbortSignal.timeout(3500),
	});
	if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
	return response.json();
}

async function initCard(card: HTMLElement, repo: string) {
	let pending = repositories.get(repo);
	if (!pending) {
		pending = fetchRepository(repo).catch((error) => {
			repositories.delete(repo);
			throw error;
		});
		repositories.set(repo, pending);
	}

	const description = card.querySelector<HTMLElement>(".gc-description")!;
	try {
		const data = await pending;
		description.textContent =
			data.description?.replace(/:[a-zA-Z0-9_]+:/g, "") || "Description not set";
		card.querySelector(".gc-language")!.textContent = data.language || "-";
		card.querySelector(".gc-forks")!.textContent = compact.format(data.forks);
		card.querySelector(".gc-stars")!.textContent = compact.format(data.stargazers_count);
		card.querySelector(".gc-license")!.textContent = data.license?.spdx_id || "no-license";
		const avatar = card.querySelector<HTMLElement>(".gc-avatar")!;
		avatar.style.backgroundImage = `url("${data.owner.avatar_url}&s=32")`;
		avatar.style.backgroundColor = "transparent";
	} catch {
		card.classList.add("fetch-error");
		description.textContent = "Repository info unavailable";
	} finally {
		card.classList.remove("fetch-waiting");
	}
}

export function initGithubCards() {
	for (const card of document.querySelectorAll<HTMLElement>(".card-github.fetch-waiting[data-github-repo]")) {
		if (initializedCards.has(card)) continue;
		initializedCards.add(card);
		void initCard(card, card.dataset.githubRepo!);
	}
}
