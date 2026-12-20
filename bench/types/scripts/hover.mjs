#!/usr/bin/env node
/**
 * Print fully expanded types (no truncation) for type expressions evaluated
 * in a fixture of a snapshot, for spot checks.
 *
 * Usage:
 *   node scripts/hover.mjs <snapshot> <fixture> "<type expr>" ["<type expr>" ...]
 * Expressions can use the fixture's exports, e.g. "keyof typeof authClient.oauth2".
 */
import { rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { benchRoot, fixtureDir } from "./lib.mjs";

const require = createRequire(join(benchRoot, "package.json"));
const ts = require("typescript");
const [snapshot, fixture, ...exprs] = process.argv.slice(2);
const dir = fixtureDir(fixture, snapshot);
const file = join(dir, "__hover.ts");
writeFileSync(
	file,
	`import type { auth, authClient } from "./index";\n${exprs
		.map((e, i) => `export type __H${i} = ${e};`)
		.join("\n")}\n`,
);
try {
	const parsed = ts.getParsedCommandLineOfConfigFile(
		join(dir, "tsconfig.json"),
		{},
		{ ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
	);
	const program = ts.createProgram([...parsed.fileNames, file], parsed.options);
	const checker = program.getTypeChecker();
	const sf = program.getSourceFile(file);
	const flags =
		ts.TypeFormatFlags.NoTruncation |
		ts.TypeFormatFlags.InTypeAlias |
		ts.TypeFormatFlags.UseFullyQualifiedType;
	let i = 0;
	for (const stmt of sf.statements) {
		if (!ts.isTypeAliasDeclaration(stmt)) continue;
		const type = checker.getTypeAtLocation(stmt.name);
		console.log(
			`// ${exprs[i++]}\n${checker.typeToString(type, stmt, flags)}\n`,
		);
	}
} finally {
	rmSync(file, { force: true });
}
