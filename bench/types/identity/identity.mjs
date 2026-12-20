#!/usr/bin/env node
/**
 * Check that two snapshots produce the same public types for every fixture.
 *
 * Usage:
 *   node identity/identity.mjs <base> <candidate> --control <base2> [--only a,b]
 *
 * For each fixture, assertions are generated from the base snapshot:
 *   - typeof auth, auth.options, auth.$context, typeof auth.api
 *   - every auth.api endpoint: the endpoint, its Parameters and ReturnType
 *   - every auth.$Infer key
 *   - typeof authClient, every authClient.$Infer key and every client action
 *     (the action, its Parameters and ReturnType)
 * Each target is checked twice: mutual assignability, and exact equality
 * `Equals<A, B>` (the `<T>() => T extends X ? 1 : 2` comparison).
 *
 * Across two copies of identical declarations `Equals` has false negatives,
 * so the same assertions are run for <base> vs <base2> (a second snapshot of
 * the same build) and only failures the control does not have count.
 * Control results are cached in identity/.cache.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import {
	benchRoot,
	fixtureNames,
	runTsc,
	snapshotsDir,
} from "../scripts/lib.mjs";

const require = createRequire(join(benchRoot, "package.json"));
const ts = require("typescript");

const args = process.argv.slice(2);
const value = (name) => {
	const i = args.indexOf(`--${name}`);
	return i === -1 ? undefined : args[i + 1];
};
const [base, candidate] = args.filter(
	(a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"),
);
const control = value("control");
if (!base || !candidate || !control) {
	throw new Error("usage: identity.mjs <base> <candidate> --control <base2>");
}
const only = value("only")?.split(",");
const exclusions = JSON.parse(
	readFileSync(join(benchRoot, "identity/exclusions.json"), "utf8"),
);
const workDir = join(benchRoot, "identity/.work");
const cacheDir = join(benchRoot, "identity/.cache");
mkdirSync(cacheDir, { recursive: true });

const lit = (k) => `[${JSON.stringify(k)}]`;

/** Enumerate assertion targets from the base snapshot's fixture types. */
function targets(fixture) {
	const dir = join(snapshotsDir, base, "fixtures", fixture);
	const parsed = ts.getParsedCommandLineOfConfigFile(
		join(dir, "tsconfig.json"),
		{},
		{ ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
	);
	const program = ts.createProgram(parsed.fileNames, parsed.options);
	const checker = program.getTypeChecker();
	const sf = program.getSourceFile(join(dir, "index.ts"));
	const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(sf));
	const typeOf = (name) => {
		const sym = exports.find((s) => s.name === name);
		return checker.getTypeOfSymbolAtLocation(sym, sf);
	};
	const props = (type) =>
		checker.getPropertiesOfType(type).map((p) => ({
			name: p.name,
			type: checker.getTypeOfSymbolAtLocation(p, sf),
		}));
	const out = [];
	const add = (label, expr) => out.push({ label, expr });

	const auth = typeOf("auth");
	add("typeof auth", "typeof X.auth");
	add("auth.options", "(typeof X.auth)['options']");
	add("auth.$context", "(typeof X.auth)['$context']");
	add("typeof auth.api", "(typeof X.auth)['api']");
	const api = props(auth).find((p) => p.name === "api");
	for (const { name } of props(api.type)) {
		const e = `(typeof X.auth)['api']${lit(name)}`;
		add(`auth.api.${name}`, e);
		add(`Parameters<auth.api.${name}>`, `Parameters<${e}>`);
		add(`ReturnType<auth.api.${name}>`, `ReturnType<${e}>`);
	}
	const infer = props(auth).find((p) => p.name === "$Infer");
	for (const { name } of props(infer.type)) {
		add(`auth.$Infer.${name}`, `(typeof X.auth)['$Infer']${lit(name)}`);
	}

	const client = typeOf("authClient");
	add("typeof authClient", "typeof X.authClient");
	const cInfer = props(client).find((p) => p.name === "$Infer");
	for (const { name } of cInfer ? props(cInfer.type) : []) {
		add(
			`authClient.$Infer.${name}`,
			`(typeof X.authClient)['$Infer']${lit(name)}`,
		);
	}
	const walk = (type, path, access, depth) => {
		for (const { name, type: t } of props(type)) {
			if (depth === 0 && name.startsWith("$")) continue;
			const p = [...path, name];
			const e = `${access}${lit(name)}`;
			const label = `authClient.${p.join(".")}`;
			if (t.getCallSignatures().length > 0) {
				add(label, e);
				add(`Parameters<${label}>`, `Parameters<${e}>`);
				add(`ReturnType<${label}>`, `ReturnType<${e}>`);
			} else if (depth < 4 && t.flags & ts.TypeFlags.Object) {
				walk(t, p, e, depth + 1);
			}
		}
	};
	walk(client, [], "(typeof X.authClient)", 0);
	const excluded = new Set(exclusions[fixture]?.labels ?? []);
	return out.filter((t) => !excluded.has(t.label));
}

/** Run the assertions for `left` vs `right`; return failing ids. */
function check(fixture, list, left, right) {
	const dir = join(workDir, `${left}__${right}`);
	mkdirSync(dir, { recursive: true });
	const file = join(dir, `${fixture}.ts`);
	const imp = (snap) =>
		relative(dir, join(snapshotsDir, snap, "fixtures", fixture, "index"));
	const header = [
		`import type * as A from "${imp(left)}";`,
		`import type * as B from "${imp(right)}";`,
		"type Equals<X, Y> = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false;",
		"type Mutual<X, Y> = [X] extends [Y] ? ([Y] extends [X] ? true : false) : false;",
		"type Expect<T extends true> = T;",
	];
	const lines = [...header];
	const byLine = new Map();
	list.forEach((t, i) => {
		const a = t.expr.replaceAll("X.", "A.");
		const b = t.expr.replaceAll("X.", "B.");
		byLine.set(lines.length + 1, `mutual ${t.label}`);
		lines.push(`type M${i} = Expect<Mutual<${a}, ${b}>>;`);
		byLine.set(lines.length + 1, `equals ${t.label}`);
		lines.push(`type E${i} = Expect<Equals<${a}, ${b}>>;`);
	});
	writeFileSync(file, `${lines.join("\n")}\n`);
	const tsconfig = join(dir, `tsconfig.${fixture}.json`);
	writeFileSync(
		tsconfig,
		JSON.stringify({
			extends: relative(dir, join(benchRoot, "tsconfig.fixture.json")),
			files: [`./${fixture}.ts`],
		}),
	);
	const res = runTsc(tsconfig, ["--pretty", "false"], { allErrors: true });
	const failed = new Set();
	const other = [];
	for (const line of res.allErrors ?? []) {
		const m = /^(.*)\((\d+),\d+\): error/.exec(line);
		if (m && m[1].endsWith(`${fixture}.ts`) && byLine.has(Number(m[2]))) {
			failed.add(byLine.get(Number(m[2])));
		} else other.push(line);
	}
	if (other.length)
		console.error(
			`${fixture}: unexpected errors\n${other.slice(0, 5).join("\n")}`,
		);
	return { failed: [...failed].sort(), unexpected: other.length };
}

const fixtures = fixtureNames().filter((f) => !only || only.includes(f));
const summary = {};
for (const fixture of fixtures) {
	const list = targets(fixture);
	const cacheFile = join(cacheDir, `${base}__${control}__${fixture}.json`);
	let ctrl;
	if (existsSync(cacheFile)) {
		ctrl = JSON.parse(readFileSync(cacheFile, "utf8"));
	}
	if (!ctrl || ctrl.count !== list.length) {
		ctrl = { count: list.length, ...check(fixture, list, base, control) };
		writeFileSync(cacheFile, JSON.stringify(ctrl, null, 2));
	}
	const result = check(fixture, list, base, candidate);
	const known = new Set(ctrl.failed);
	const fresh = result.failed.filter((f) => !known.has(f));
	summary[fixture] = {
		assertions: list.length * 2,
		controlFailures: ctrl.failed.length,
		candidateFailures: result.failed.length,
		newFailures: fresh,
		unexpected: result.unexpected,
	};
	console.log(
		`${fixture.padEnd(24)} assertions ${String(list.length * 2).padStart(5)}  control-fail ${String(ctrl.failed.length).padStart(4)}  candidate-fail ${String(result.failed.length).padStart(4)}  new ${fresh.length}${fresh.length ? `\n  ${fresh.slice(0, 20).join("\n  ")}` : ""}`,
	);
}
const out = value("json");
if (out) writeFileSync(out, `${JSON.stringify(summary, null, 2)}\n`);
const clean = Object.values(summary).every(
	(s) => s.newFailures.length === 0 && s.unexpected === 0,
);
console.log(clean ? "IDENTITY: clean" : "IDENTITY: DIFFERENCES");
process.exitCode = clean ? 0 : 1;
