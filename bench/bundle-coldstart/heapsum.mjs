// node heapsum.mjs file.heapprofile [filter] -> self bytes by function (top 30)
import { readFileSync } from "node:fs";

const p = JSON.parse(readFileSync(process.argv[2]));
const self = new Map();
let total = 0;
const walk = (n, stack) => {
	const s = n.selfSize;
	const f = `${n.callFrame.functionName || "(anon)"} ${n.callFrame.url.replace(/.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, "").replace(/.*\/packages\//, "@ws/")}:${n.callFrame.lineNumber}`;
	total += s;
	self.set(f, (self.get(f) ?? 0) + s);
	for (const c of n.children) walk(c, stack);
};
walk(p.head, []);
for (const [f, s] of [...self]
	.sort((a, b) => b[1] - a[1])
	.slice(0, Number(process.argv[3] ?? 30)))
	console.log(((100 * s) / total).toFixed(1).padStart(5) + "%", f);
