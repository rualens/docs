// Shared by the scripts that read a release of rualens/rualens on GitHub.
//
// GITHUB_TOKEN, when set, authenticates the requests; a private repository needs it.

export const repo = 'rualens/rualens';

export function apiHeaders(accept = 'application/vnd.github+json') {
  const headers = { Accept: accept, 'User-Agent': 'rualens-docs' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

// The tag of the latest release, or null when no release is visible (while the repository is
// private and the token cannot read it).
export async function latestTag() {
  const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: apiHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub API: ${res.status} ${await res.text()}`);
  return (await res.json()).tag_name;
}
