#!/usr/bin/env node
/**
 * Measure type-check cost per fixture with `tsc --extendedDiagnostics`.
 *
 * Usage:
 *   node scripts/measure.mjs [--only a,b] [--json out.json] [--repo] [--snapshot name] [--runs 3]
 *
 * Instantiations, Types and Symbols are deterministic and must match across
 * runs (the script fails otherwise). Memory used is the median of the runs.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
	fixtureDir,
	fixtureNames,
	repoProjects,
	repoRoot,
	runTsc,
} from "./lib.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const value = (name) => {
	const i = args.indexOf(`--${name}`);
	return i === -1 ? undefined : args[i + 1];
};

const snapshot = value("snapshot");
const runs = Number(value("runs") ?? 3);
const only = value("only")?.split(",");
let targets = fixtureNames().map((name) => ({
	name,
	project: join(fixtureDir(name, snapshot), "tsconfig.json"),
	extra: [],
}));
if (flag("repo")) {
	if (snapshot)
		throw new Error("--repo measures the working tree, not snapshots");
	for (const [name, project] of Object.entries(repoProjects)) {
		targets.push({
			name,
			project: join(repoRoot, project),
			// Do not reuse or write tsbuildinfo, so every run checks everything.
			extra: ["--noEmit", "--composite", "false", "--incremental", "false"],
		});
	}
}
if (only) targets = targets.filter((t) => only.includes(t.name));

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const results = {};
for (const t of targets) {
	const samples = [];
	for (let i = 0; i < runs; i++) samples.push(runTsc(t.project, t.extra));
	for (const key of ["instantiations", "types", "symbols"]) {
		const distinct = new Set(samples.map((s) => s[key]));
		if (distinct.size !== 1) {
			throw new Error(
				`${t.name}: ${key} differs across runs: ${[...distinct]}`,
			);
		}
	}
	const [first] = samples;
	results[t.name] = {
		instantiations: first.instantiations,
		types: first.types,
		symbols: first.symbols,
		memoryKB: median(samples.map((s) => s.memoryKB)),
		errors: first.errors,
	};
	if (first.errors) console.error(`${t.name}: type errors\n${first.output}`);
	const r = results[t.name];
	console.log(
		`${t.name.padEnd(26)} inst ${String(r.instantiations).padStart(10)}  types ${String(r.types).padStart(8)}  symbols ${String(r.symbols).padStart(8)}  mem ${r.memoryKB}K${r.errors ? "  (errors)" : ""}`,
	);
}
const out = value("json");
if (out) writeFileSync(out, `${JSON.stringify(results, null, 2)}\n`);
