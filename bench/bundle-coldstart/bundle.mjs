// Usage: node bundle.mjs [entry...]  -> JSON summary + per-module breakdown

import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { build } from "esbuild";
import { rolldown } from "rolldown";

const here = dirname(fileURLToPath(import.meta.url));
const external = [
	"react",
	"react-dom",
	"vue",
	"svelte",
	"svelte/*",
	"solid-js",
	"solid-js/*",
];
const entries = process.argv.slice(2).length
	? process.argv.slice(2)
	: readdirSync(join(here, "entries")).map((f) => f.replace(/\.js$/, ""));
const sizes = (b) => ({
	min: b.length,
	gzip: gzipSync(b, { level: 9 }).length,
	br: brotliCompressSync(b, {
		params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
	}).length,
});
const short = (p) =>
	p
		.replace(/.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, "")
		.replace(/.*\/packages\//, "@ws/");
const SERVER =
	/zod|kysely|jose|@noble|db\/schema|\/crypto\/|better-call\/dist\/(?!client)|endpoint|password/;
const out = {};
mkdirSync(join(here, "out"), { recursive: true });
for (const e of entries) {
	const input = join(here, "entries", e + ".js");
	const r = await build({
		entryPoints: [input],
		bundle: true,
		minify: true,
		format: "esm",
		platform: "browser",
		write: false,
		metafile: true,
		external,
		legalComments: "none",
		logLevel: "error",
	});
	const code = Buffer.from(r.outputFiles[0].contents);
	const mods = Object.entries(Object.values(r.metafile.outputs)[0].inputs)
		.map(([k, v]) => [short(k), v.bytesInOutput])
		.filter(([, b]) => b > 0)
		.sort((a, b) => b[1] - a[1]);
	const bundle = await rolldown({
		input,
		platform: "browser",
		external: (id) =>
			external.some((x) =>
				x.endsWith("/*") ? id.startsWith(x.slice(0, -1)) : id === x,
			),
		logLevel: "silent",
	});
	const { output } = await bundle.generate({ format: "esm", minify: true });
	const rolldownCode = Buffer.from(output[0].code);
	out[e] = {
		esbuild: sizes(code),
		rolldown: sizes(rolldownCode),
		modules: mods.length,
		serverModules: mods.filter(([m]) => SERVER.test(m)),
		top: mods.slice(0, 25),
	};
	writeFileSync(join(here, "out", e + ".min.js"), code);
}
writeFileSync(join(here, "out", "bundle.json"), JSON.stringify(out, null, 1));
for (const [e, v] of Object.entries(out))
	console.log(
		`${e.padEnd(12)} esbuild min ${v.esbuild.min} gz ${v.esbuild.gzip} br ${v.esbuild.br} | rolldown min ${v.rolldown.min} gz ${v.rolldown.gzip} br ${v.rolldown.br} | mods ${v.modules}`,
	);
