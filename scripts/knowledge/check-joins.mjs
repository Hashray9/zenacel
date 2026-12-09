#!/usr/bin/env node
// Join notes between the lanes (docs/automation/LANES.md), checked by a script instead of memory:
// - A stand-in (a comment `STAND-IN J-0007` above a fake) is allowed only while note
//   J-0007 exists and is still "asked" or "ready". Once the note is "in-use" or
//   "withdrawn", no stand-in may remain, so no fake reaches users by being forgotten.
// - A "ready" or "in-use" note that names contract functions (`contract: a, b`) must
//   name functions that really exist in the contract file (project.config.mjs joins.contractFile).
// Does nothing when lanes are off.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import config from '../project.config.mjs';
import { repoRoot } from '../lib/repo.mjs';
import { LANES, loadEntries } from './lib.mjs';

const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|vue|svelte|py|go|rs|kt|swift|dart)$/;
const MARKER = /STAND-IN\s+(J-\d{4})\b/g;

/** Every `STAND-IN J-NNNN` marker in a file's text, with its line number. */
export function findStandIns(rel, text) {
  const found = [];
  text.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(MARKER)) found.push({ where: `${rel}:${i + 1}`, id: m[1] });
  });
  return found;
}

/** Names listed in a note's `contract:` field. */
export function contractNames(value) {
  return String(value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** @returns {string[]} problems */
export function checkJoins({ joins, standIns, contractSource, contractPattern = config.joins.contractPattern, contractFile = config.joins.contractFile }) {
  const problems = [];
  const byId = new Map(joins.map((j) => [j.data.id, j]));
  for (const { where, id } of standIns) {
    const j = byId.get(id);
    if (!j) problems.push(`${where}: stand-in for ${id}, but docs/joins/ has no ${id}: write the join note`);
    else if (!['asked', 'ready'].includes(j.data.status)) {
      problems.push(`${where}: stand-in for ${id}, but ${id} is "${j.data.status}": replace the stand-in with the real call`);
    }
  }
  if (contractSource !== null) {
    for (const { rel, data } of joins) {
      if (!['ready', 'in-use'].includes(data.status)) continue;
      for (const name of contractNames(data.contract)) {
        const re = new RegExp(contractPattern.replace('NAME', name.replace(/[^\w$]/g, '')));
        if (!re.test(contractSource)) problems.push(`${rel}: says the contract has "${name}", but ${contractFile} does not declare it`);
      }
    }
  }
  return problems;
}

function codeFiles(root, dir) {
  const abs = path.join(root, dir);
  if (!existsSync(abs)) return [];
  const out = [];
  for (const name of readdirSync(abs)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const rel = `${dir}/${name}`;
    if (statSync(path.join(root, rel)).isDirectory()) out.push(...codeFiles(root, rel));
    else if (CODE.test(name)) out.push(rel);
  }
  return out;
}

function main() {
  if (!LANES.length) {
    console.log('Join notes: lanes are off (project.config.mjs), nothing to check.');
    return 0;
  }
  const root = repoRoot();
  const { entries: joins } = loadEntries(root, 'join');
  const standIns = (config.joins.standInDirs ?? [])
    .flatMap((d) => codeFiles(root, d))
    .flatMap((rel) => findStandIns(rel, readFileSync(path.join(root, rel), 'utf8')));
  const file = config.joins.contractFile;
  const contractSource = file && existsSync(path.join(root, file)) ? readFileSync(path.join(root, file), 'utf8') : null;
  const problems = checkJoins({ joins, standIns, contractSource });
  if (problems.length === 0) {
    console.log(`Join notes OK (${joins.length} notes, ${standIns.length} stand-ins).`);
    return 0;
  }
  console.error('Join notes check FAILED:');
  for (const p of problems) console.error(`  ${p}`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = main();
}
