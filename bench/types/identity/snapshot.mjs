#!/usr/bin/env node
/**
 * Save the current build's package dist folders as a snapshot that fixtures can be
 * type-checked against: identity/.snapshots/<name>/node_modules.
 *
 * Usage: node identity/snapshot.mjs <name>
 *
 * Workspace packages are copied (package.json + dist). Their third-party
 * dependencies are symlinked to the pnpm store, so two snapshots differ only
 * in the declaration files built from this repo.
 */
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
} from "node:fs";
import { join } from "node:path";
import { benchRoot, repoRoot, snapshotsDir } from "../scripts/lib.mjs";

const name = process.argv[2];
if (!name) throw new Error("usage: snapshot.mjs <name>");
const dest = join(snapshotsDir, name);
rmSync(dest, { recursive: true, force: true });
mkdirSync(join(dest, "node_modules"), { recursive: true });

const packagesDir = join(repoRoot, "packages");
const workspace = new Set();
const pkgs = [];
for (const dir of readdirSync(packagesDir)) {
	const pkgJson = join(packagesDir, dir, "package.json");
	if (!existsSync(pkgJson) || !existsSync(join(packagesDir, dir, "dist"))) {
		continue;
	}
	const { name: pkgName } = JSON.parse(readFileSync(pkgJson, "utf8"));
	workspace.add(realpathSync(join(packagesDir, dir)));
	pkgs.push({ dir: join(packagesDir, dir), pkgName });
}

/** List `node_modules` entries, descending one level into scopes. */
function entries(nodeModules) {
	if (!existsSync(nodeModules)) return [];
	const out = [];
	for (const e of readdirSync(nodeModules)) {
		if (e.startsWith(".")) continue;
		if (e.startsWith("@")) {
			for (const s of readdirSync(join(nodeModules, e))) out.push(`${e}/${s}`);
		} else out.push(e);
	}
	return out;
}

for (const { dir, pkgName } of pkgs) {
	const target = join(dest, "node_modules", pkgName);
	mkdirSync(target, { recursive: true });
	cpSync(join(dir, "package.json"), join(target, "package.json"));
	cpSync(join(dir, "dist"), join(target, "dist"), { recursive: true });
	for (const dep of entries(join(dir, "node_modules"))) {
		const real = realpathSync(join(dir, "node_modules", dep));
		// Workspace deps resolve to the snapshot copies one level up.
		if (workspace.has(real)) continue;
		const link = join(target, "node_modules", dep);
		mkdirSync(join(link, ".."), { recursive: true });
		symlinkSync(real, link);
	}
}
for (const dep of entries(join(benchRoot, "node_modules"))) {
	const real = realpathSync(join(benchRoot, "node_modules", dep));
	if (workspace.has(real) || dep === "typescript") continue;
	const link = join(dest, "node_modules", dep);
	if (existsSync(link)) continue;
	mkdirSync(join(link, ".."), { recursive: true });
	symlinkSync(real, link);
}
cpSync(join(benchRoot, "fixtures"), join(dest, "fixtures"), {
	recursive: true,
});
cpSync(
	join(benchRoot, "tsconfig.fixture.json"),
	join(dest, "tsconfig.fixture.json"),
);
console.log(`snapshot ${name}: ${pkgs.length} packages -> ${dest}`);
