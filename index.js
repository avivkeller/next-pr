const API = "https://api.github.com";

function headers(token) {
  const h = {
    Accept: "application/vnd.github+json",
    "User-Agent": "next-pr-number",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

async function latest(owner, repo, kind, token) {
  const url = `${API}/repos/${owner}/${repo}/${kind}?state=all&sort=created&direction=desc&per_page=1`;
  const res = await fetch(url, { headers: headers(token) });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} ${res.statusText} for ${owner}/${repo}`);
  }
  const items = await res.json();
  return items.length ? items[0].number : 0;
}

export function parseRepo(input) {
  const m = String(input)
    .trim()
    .replace(/^https?:\/\/github\.com\//, "")
    .replace(/\.git$/, "")
    .match(/^([^/\s]+)\/([^/\s]+)/);
  if (!m) throw new Error(`Invalid repo: "${input}" (expected owner/repo)`);
  return { owner: m[1], repo: m[2] };
}

/**
 * PRs and issues share one number sequence, so the next PR number is
 * one more than the highest of the two.
 */
export async function nextPrNumber(input, { token = process.env.GITHUB_TOKEN } = {}) {
  const { owner, repo } = parseRepo(input);
  const [issue, pull] = await Promise.all([
    latest(owner, repo, "issues", token),
    latest(owner, repo, "pulls", token),
  ]);
  return Math.max(issue, pull) + 1;
}

export default nextPrNumber;