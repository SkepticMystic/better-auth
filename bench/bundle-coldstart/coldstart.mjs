// node coldstart.mjs [scenario...]; runs each scenario RUNS times in a fresh process, reports median
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const RUNS = Number(process.env.RUNS ?? 5);
const def = [
	"import:better-auth",
	"import:better-auth/minimal",
	"import:better-auth/plugins",
	"import:better-auth/plugins/organization",
	"import:better-auth/plugins/admin",
	"import:@better-auth/api-key",
	"import:@better-auth/oauth-provider",
	"import:@better-auth/sso",
	"import:@better-auth/stripe",
	"import:better-auth/svelte-kit",
	"import:better-auth/next-js",
	"import:better-auth/node",
	"init:minimal",
	"init:large",
];
const scenarios = process.argv.slice(2).length ? process.argv.slice(2) : def;
const med = (xs) => xs.sort((a, b) => a - b)[xs.length >> 1];
const all = {};
for (const s of scenarios) {
	const runs = [];
	for (let i = 0; i < RUNS; i++)
		runs.push(
			JSON.parse(
				execFileSync(process.execPath, ["coldstart-child.mjs", s], {
					cwd: import.meta.dirname,
					encoding: "utf8",
				})
					.trim()
					.split("\n")
					.pop(),
			),
		);
	const out = {};
	for (const k of Object.keys(runs[0]))
		if (k !== "scenario")
			out[k] = {
				alloc: med(runs.map((r) => r[k].alloc)),
				modules: runs[0][k].modules,
				bytes: runs[0][k].bytes,
			};
	all[s] = out;
	for (const [k, v] of Object.entries(out))
		console.log(
			`${s.padEnd(40)} ${k.padEnd(18)} alloc ${(v.alloc / 1024).toFixed(0).padStart(7)} KiB  modules ${String(v.modules).padStart(4)}  src ${(v.bytes / 1024).toFixed(0).padStart(6)} KiB`,
		);
}
writeFileSync(
	new URL("./out/coldstart.json", import.meta.url),
	JSON.stringify(all, null, 1),
);
