import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const benchRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const repoRoot = resolve(benchRoot, "../..");
export const tscBin = join(benchRoot, "node_modules/typescript/bin/tsc");
export const snapshotsDir = join(benchRoot, "identity/.snapshots");

export function fixtureNames() {
	return readdirSync(join(benchRoot, "fixtures")).sort();
}

/** Repo projects measured with `--repo`. Paths are relative to the repo root. */
export const repoProjects = {
	"repo:better-auth": "packages/better-auth/tsconfig.json",
	"repo:organization-tests": "bench/types/repo/tsconfig.organization.json",
	"repo:oauth-provider": "packages/oauth-provider/tsconfig.json",
};

export function fixtureDir(name, snapshot) {
	const base = snapshot ? join(snapshotsDir, snapshot) : benchRoot;
	const dir = join(base, "fixtures", name);
	if (!existsSync(dir)) throw new Error(`missing fixture ${dir}`);
	return dir;
}

const KEYS = {
	Files: "files",
	Symbols: "symbols",
	Types: "types",
	Instantiations: "instantiations",
	"Memory used": "memoryKB",
};

/** Run tsc once with --extendedDiagnostics and return the counters. */
export function runTsc(project, extraArgs = [], { allErrors = false } = {}) {
	let out;
	let failed = false;
	try {
		out = execFileSync(
			process.execPath,
			[tscBin, "-p", project, "--extendedDiagnostics", ...extraArgs],
			{ encoding: "utf8", maxBuffer: 1 << 28, cwd: repoRoot },
		);
	} catch (error) {
		out = `${error.stdout ?? ""}`;
		failed = true;
	}
	const stats = { errors: failed };
	for (const line of out.split("\n")) {
		const m = /^([A-Za-z ]+):\s+([\d.]+)K?\s*$/.exec(line.trim());
		if (m && KEYS[m[1]]) stats[KEYS[m[1]]] = Number(m[2]);
	}
	if (allErrors) {
		stats.allErrors = out.split("\n").filter((l) => l.includes("error TS"));
	}
	if (failed) {
		stats.output = out
			.split("\n")
			.filter((l) => l.includes("error TS"))
			.slice(0, 10)
			.join("\n");
	}
	return stats;
}
