// Shared helpers for the knowledge docs: insights, questions, proposals, decisions (and join notes when lanes are on).
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import config from '../project.config.mjs';

/** The build lanes from project.config.mjs ([] = one builder at a time). */
export const LANES = config.lanes ?? [];

const BASE_KINDS = {
  insight: {
    dir: 'docs/insights',
    prefix: 'INS',
    title: 'Insights',
    intro: "Findings from agents' research and building. One file per insight. Read before working in the same area.",
    required: ['id', 'title', 'author', 'date', 'depth', 'confidence'],
    enums: { depth: ['light', 'medium', 'deep'], confidence: ['low', 'medium', 'high'] },
    columns: ['id', 'title', 'author', 'date', 'depth', 'confidence'],
  },
  question: {
    dir: 'docs/questions',
    prefix: 'Q',
    title: 'Questions for the owner',
    intro: 'Open questions only the owner can answer. Asked one at a time. Answer with "answer Q-NNNN: ...".',
    required: ['id', 'title', 'author', 'date', 'status'],
    enums: { status: ['open', 'answered', 'withdrawn'] },
    columns: ['id', 'title', 'status', 'author', 'date'],
  },
  proposal: {
    dir: 'docs/proposals',
    prefix: 'P',
    title: 'Proposals',
    intro: 'Suggestions from agents. Nothing here is built until the owner sends "approve P-NNNN".',
    required: ['id', 'title', 'author', 'date', 'status'],
    enums: { status: ['proposed', 'approved', 'rejected', 'implemented', 'withdrawn'] },
    columns: ['id', 'title', 'status', 'author', 'date', 'decided'],
  },
  decision: {
    dir: 'docs/decisions',
    prefix: 'D',
    title: 'Decisions',
    intro: 'What the owner and agents have agreed. Follow these; change one only through a new proposal.',
    required: ['id', 'title', 'date', 'status'],
    enums: { status: ['agreed', 'superseded'] },
    columns: ['id', 'title', 'status', 'date'],
  },
};

/** The join-note kind for a set of lanes. */
export function joinKind(lanes) {
  return {
    dir: 'docs/joins',
    prefix: 'J',
    title: 'Join notes between the lanes',
    intro:
      'Where the lanes meet: what one side needs or has built for the other, and the stand-ins used until it is real. `from` is the lane that wrote the note, `next` the lane that must act now. Rules: docs/automation/LANES.md.',
    required: ['id', 'title', 'author', 'date', 'status', 'from', 'next'],
    enums: { status: ['asked', 'ready', 'in-use', 'withdrawn'], from: lanes, next: [...lanes, 'none'] },
    columns: ['id', 'title', 'status', 'from', 'next', 'author', 'date'],
  };
}

/** The knowledge kinds for a set of lanes (join notes exist only when lanes are on). */
export function kindsFor(lanes) {
  return lanes.length ? { ...BASE_KINDS, join: joinKind(lanes) } : { ...BASE_KINDS };
}

export const KINDS = kindsFor(LANES);

export const ID_DIGITS = 4;

/** Parse a simple `key: value` frontmatter block. Values may be quoted. */
export function parseFrontmatter(text) {
  const src = text.replace(/\r\n/g, '\n');
  if (!src.startsWith('---\n')) return { data: null, body: src };
  const end = src.indexOf('\n---', 4);
  if (end === -1) return { data: null, body: src };
  const data = {};
  for (const line of src.slice(4, end).split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    data[m[1]] = value;
  }
  const after = src.indexOf('\n', end + 4);
  return { data, body: after === -1 ? '' : src.slice(after + 1) };
}

/** Files that hold entries: `<ID>-<slug>.md`, ignoring INDEX.md and `_templates`. */
export function entryFiles(root, kind) {
  const dir = path.join(root, KINDS[kind].dir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'INDEX.md' && !f.startsWith('_'))
    .sort();
}

/** Load and validate all entries of a kind. */
export function loadEntries(root, kind) {
  const spec = KINDS[kind];
  const entries = [];
  const errors = [];
  for (const file of entryFiles(root, kind)) {
    const rel = `${spec.dir}/${file}`;
    const { data } = parseFrontmatter(readFileSync(path.join(root, spec.dir, file), 'utf8'));
    for (const p of validateEntry(kind, file, data)) errors.push(`${rel}: ${p}`);
    if (data) entries.push({ file, rel, data });
  }
  const seen = new Map();
  for (const e of entries) {
    if (seen.has(e.data.id)) errors.push(`${e.rel}: duplicate id ${e.data.id} (also in ${seen.get(e.data.id)})`);
    else seen.set(e.data.id, e.rel);
  }
  entries.sort((a, b) => String(a.data.id).localeCompare(String(b.data.id)));
  return { entries, errors };
}

export function validateEntry(kind, file, data, kinds = KINDS) {
  const spec = kinds[kind];
  if (!data) return ['missing frontmatter (--- block at the top)'];
  const problems = [];
  for (const key of spec.required) if (!data[key]) problems.push(`missing "${key}"`);
  if (data.id && !new RegExp(`^${spec.prefix}-\\d{${ID_DIGITS}}$`).test(data.id)) problems.push(`id "${data.id}" must look like ${spec.prefix}-0001`);
  if (data.id && !file.startsWith(`${data.id}-`)) problems.push(`file name must start with "${data.id}-"`);
  for (const [key, allowed] of Object.entries(spec.enums)) {
    if (data[key] && !allowed.includes(data[key])) problems.push(`"${key}" must be one of: ${allowed.join(', ')}`);
  }
  for (const key of ['date', 'decided', 'answered']) {
    if (data[key] && !/^\d{4}-\d{2}-\d{2}$/.test(data[key])) problems.push(`"${key}" must be a date like 2026-11-13`);
  }
  if (kind === 'join') {
    const open = ['asked', 'ready'].includes(data.status);
    if (open && data.next === 'none') problems.push(`an "${data.status}" note needs "next": the lane that must act now`);
    if (!open && data.next && data.next !== 'none') problems.push(`a note that is "${data.status}" has nobody to act: set "next: none"`);
  }
  return problems;
}

const cell = (value) => String(value ?? '').replace(/\|/g, '\\|');

/** Render INDEX.md for a kind. Deterministic: depends only on the entries. */
export function renderIndex(kind, entries, kinds = KINDS, lanes = LANES) {
  const spec = kinds[kind];
  const lines = [
    `# ${spec.title}`,
    '',
    '<!-- Generated by scripts/knowledge/build-indexes.mjs. Do not edit by hand; run `npm run knowledge:index`. -->',
    '',
    spec.intro,
    '',
  ];
  if (kind === 'proposal') {
    const waiting = entries.filter((e) => e.data.status === 'proposed').map((e) => e.data.id);
    lines.push(`**Awaiting the owner's decision:** ${waiting.length ? waiting.join(', ') : 'none'}`, '');
  }
  if (kind === 'question') {
    const open = entries.filter((e) => e.data.status === 'open').map((e) => e.data.id);
    lines.push(`**Open:** ${open.length ? open.join(', ') : 'none'}`, '');
  }
  if (kind === 'join') {
    for (const lane of lanes) {
      const waiting = entries.filter((e) => ['asked', 'ready'].includes(e.data.status) && e.data.next === lane).map((e) => e.data.id);
      lines.push(`**Waiting for the ${lane} lane:** ${waiting.length ? waiting.join(', ') : 'none'}`, '');
    }
  }
  if (entries.length === 0) {
    lines.push('_None yet._', '');
    return lines.join('\n');
  }
  lines.push(`| ${spec.columns.join(' | ')} |`, `| ${spec.columns.map(() => '---').join(' | ')} |`);
  for (const e of entries) {
    lines.push(`| ${spec.columns.map((c) => (c === 'id' ? `[${cell(e.data.id)}](${e.file})` : cell(e.data[c]))).join(' | ')} |`);
  }
  lines.push('');
  return lines.join('\n');
}

/** Next free id for a kind, e.g. "P-0004". */
export function nextId(kind, entries) {
  const nums = entries
    .map((e) => String(e.data.id ?? '').match(/-(\d+)$/))
    .filter(Boolean)
    .map((m) => Number(m[1]));
  return `${KINDS[kind].prefix}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(ID_DIGITS, '0')}`;
}

/** Ids already taken in a list of file names (e.g. on another session's open branch). */
export function idsInFileNames(kind, names) {
  const re = new RegExp(`^(${KINDS[kind].prefix}-\\d{${ID_DIGITS}})-`);
  return names
    .map((n) => path.basename(n).match(re))
    .filter(Boolean)
    .map((m) => ({ data: { id: m[1] } }));
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Agent roles. Each lane has its own builder series (FrontBuilder, BackBuilder...):
 * each lane runs one build at a time, so its own counter never hands out the
 * same name twice (a shared counter once gave two lanes the same name at once).
 */
export const rolesFor = (lanes) => ['Architect', 'Builder', ...lanes.map((l) => `${cap(l)}Builder`), 'Explorer', 'Reviewer', 'ControlRoom', 'BrainKeeper'];
export const ROLES = rolesFor(LANES);

/** Next agent name for a role from the registry text, e.g. "Builder-004". Each role counts on its own. */
export function nextAgentName(role, registryText, roles = ROLES) {
  const canonical = roles.find((r) => r.toLowerCase() === String(role).toLowerCase());
  if (!canonical) throw new Error(`unknown role "${role}"; use one of: ${roles.join(', ')}`);
  let max = 0;
  for (const m of registryText.matchAll(new RegExp(`\\b${canonical}-(\\d{3})\\b`, 'g'))) max = Math.max(max, Number(m[1]));
  return `${canonical}-${String(max + 1).padStart(3, '0')}`;
}
