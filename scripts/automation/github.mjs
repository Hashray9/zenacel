// GitHub REST client built on `gh api`.
//
// Claude cloud sessions reach GitHub through a proxy that allows REST only
// (`gh pr`, `gh issue` and GraphQL are blocked), so everything here is plain
// REST. Works the same in cloud sessions and in GitHub Actions.
import { execFileSync } from 'node:child_process';
import config from '../project.config.mjs';
import { git } from '../lib/repo.mjs';

export const AUTOMATION_MARKER = '<!-- automation -->';
export const VERDICT_RE = /<!-- pr-agent:verdict sha=([0-9a-f]{40}) verdict=(APPROVE|CHANGES) -->/;
export const CI_WORKFLOW = 'ci.yml';

const LANE_COLORS = ['fbca04', '5319e7', '0e8a16', 'c2e0c6'];
export const LABELS = [
  { name: 'agent-review', color: '1d76db', description: 'Ready: starts the PR agent' },
  { name: 'changes-needed', color: 'e99695', description: 'CI or review failed; next "Build next" fixes it' },
  { name: 'needs-human', color: 'd93f0b', description: 'Needs the owner (protected paths, policy, conflicts)' },
  { name: 'human-approved', color: '0e8a16', description: 'Owner said "approve PR #N": lifts policy objections only' },
  { name: 'hold', color: '000000', description: 'Owner: do not touch' },
  { name: 'pr-agent:merged', color: 'c5def5', description: 'Merged by the gate' },
  { name: 'revert', color: 'b60205', description: 'PR agent revert for a red main' },
  ...(config.lanes ?? []).map((lane, i) => ({ name: `lane-${lane}`, color: LANE_COLORS[i % LANE_COLORS.length], description: `${lane} lane` })),
  ...((config.lanes ?? []).length ? [{ name: 'lane-joint', color: 'bfd4f2', description: 'Needs both lanes: runs while no other build PR is open' }] : []),
];

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** "owner/repo" from any remote URL shape, including the cloud proxy's. */
export function parseRepoSlug(url) {
  const parts = url.trim().replace(/\.git$/, '').replace(/\/+$/, '').split(/[/:]/).filter(Boolean);
  if (parts.length < 2) throw new Error(`cannot read owner/repo from "${url}"`);
  return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
}

export function repoSlug() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  return parseRepoSlug(git(['remote', 'get-url', 'origin']));
}

/** Call the REST API. `path` may contain "{repo}", replaced by owner/repo. */
export function api(path, { method = 'GET', body } = {}) {
  const resolved = path.replace('{repo}', repoSlug());
  const args = ['api', '-X', method, '-H', 'Accept: application/vnd.github+json', resolved];
  if (body !== undefined) args.push('--input', '-');
  try {
    const out = execFileSync('gh', args, {
      encoding: 'utf8',
      input: body !== undefined ? JSON.stringify(body) : undefined,
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return out.trim() ? JSON.parse(out) : null;
  } catch (err) {
    const text = `${err.stderr ?? ''}${err.stdout ?? ''}`;
    const status = Number((text.match(/HTTP (\d{3})/) ?? [])[1]) || undefined;
    throw new GitHubError(`gh api ${method} ${resolved} failed: ${text.trim() || err.message}`, status);
  }
}

/** GET every page of a list endpoint (manual paging: `--paginate` can stop after one page). */
export function apiList(path, key) {
  const items = [];
  for (let page = 1; page < 50; page++) {
    const res = api(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    const list = key ? res[key] : res;
    items.push(...list);
    if (list.length < 100) break;
  }
  return items;
}

export const getPR = (n) => api(`repos/{repo}/pulls/${n}`);
export const listOpenPRs = () => apiList('repos/{repo}/pulls?state=open');
export const listCheckRuns = (sha) => apiList(`repos/{repo}/commits/${sha}/check-runs`, 'check_runs');
export const listComments = (n) => apiList(`repos/{repo}/issues/${n}/comments`);
export const createComment = (n, body) => api(`repos/{repo}/issues/${n}/comments`, { method: 'POST', body: { body } });
export const addLabels = (n, labels) => api(`repos/{repo}/issues/${n}/labels`, { method: 'POST', body: { labels } });
export const updatePR = (n, fields) => api(`repos/{repo}/pulls/${n}`, { method: 'PATCH', body: fields });
export const createPR = ({ title, head, base = 'main', body = '', draft = false }) =>
  api('repos/{repo}/pulls', { method: 'POST', body: { title, head, base, body, draft } });
export const mergePR = (n, sha, commitTitle) =>
  api(`repos/{repo}/pulls/${n}/merge`, { method: 'PUT', body: { sha, merge_method: 'squash', commit_title: commitTitle } });
export const dispatchWorkflow = (workflow, ref) => api(`repos/{repo}/actions/workflows/${workflow}/dispatches`, { method: 'POST', body: { ref } });

export function removeLabel(n, label) {
  try {
    api(`repos/{repo}/issues/${n}/labels/${encodeURIComponent(label)}`, { method: 'DELETE' });
  } catch (err) {
    if (err.status !== 404) throw err;
  }
}

/** Recent CI runs on main (push and manual runs). */
export function listMainRuns(limit = 20) {
  const res = api(`repos/{repo}/actions/workflows/${CI_WORKFLOW}/runs?branch=main&per_page=${limit}`);
  return res.workflow_runs.filter((r) => r.event === 'push' || r.event === 'workflow_dispatch');
}

export function ensureLabels() {
  const existing = new Set(apiList('repos/{repo}/labels').map((l) => l.name));
  const created = [];
  for (const label of LABELS) {
    if (existing.has(label.name)) continue;
    api('repos/{repo}/labels', { method: 'POST', body: label });
    created.push(label.name);
  }
  return created;
}

/** Newest run (highest id) of each check name. Older runs, such as skipped draft runs, don't count. */
export function newestByName(checkRuns) {
  const byName = new Map();
  for (const run of checkRuns) {
    const prev = byName.get(run.name);
    if (!prev || run.id > prev.id) byName.set(run.name, run);
  }
  return byName;
}

/** Latest verdict comment and the human comments after it. */
export function findVerdict(comments) {
  let verdict = null;
  let index = -1;
  comments.forEach((c, i) => {
    const m = (c.body ?? '').match(VERDICT_RE);
    if (m) {
      verdict = { sha: m[1], verdict: m[2], id: c.id, createdAt: c.created_at };
      index = i;
    }
  });
  const after = index === -1 ? [] : comments.slice(index + 1);
  return { verdict, humanCommentsAfter: after.filter((c) => !(c.body ?? '').includes(AUTOMATION_MARKER) && !VERDICT_RE.test(c.body ?? '')) };
}
