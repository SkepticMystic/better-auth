// Run in a fresh process: node coldstart-child.mjs <scenario>
import { registerHooks } from "node:module";
import v8 from "node:v8";

const files = new Map();
registerHooks({
	load(url, ctx, next) {
		const r = next(url, ctx);
		if (url.startsWith("file:"))
			files.set(
				url,
				r.source == null
					? 0
					: typeof r.source === "string"
						? r.source.length
						: r.source.byteLength,
			);
		return r;
	},
});
const alloc = () => v8.getHeapStatistics().total_allocated_bytes;
const scenario = process.argv[2];
const res = {};
const snap = (label, a0, f0) => {
	res[label] = {
		alloc: alloc() - a0,
		modules: files.size - f0,
		bytes: [...files.values()].slice(f0).reduce((a, b) => a + b, 0),
	};
};
const a0 = alloc();
const [kind, spec] = scenario.split(":");
if (kind === "import") {
	for (const s of spec.split("+")) await import(s);
	snap("import", a0, 0);
} else {
	const { betterAuth } = await import("better-auth");
	const { memoryAdapter } = await import("better-auth/adapters/memory");
	let plugins = [];
	if (spec === "large") {
		const P = await import("better-auth/plugins");
		const { passkey } = await import("@better-auth/passkey");
		const { apiKey } = await import("@better-auth/api-key");
		plugins = [
			P.organization(),
			P.admin(),
			P.twoFactor(),
			P.magicLink({ sendMagicLink: async () => {} }),
			P.emailOTP({ sendVerificationOTP: async () => {} }),
			P.username(),
			passkey(),
			apiKey(),
			P.jwt(),
			P.multiSession(),
			P.bearer(),
			P.openAPI(),
			P.anonymous(),
			P.phoneNumber({ sendOTP: async () => {} }),
		];
	}
	snap("imports", a0, 0);
	const db = {};
	const a1 = alloc(),
		f1 = files.size;
	const auth = betterAuth({
		baseURL: "http://localhost:3000",
		secret: "x".repeat(40),
		database: memoryAdapter(db),
		emailAndPassword: { enabled: true },
		plugins,
		telemetry: { enabled: false },
		logger: { disabled: true },
	});
	snap("betterAuth()", a1, f1);
	const a1b = alloc(),
		f1b = files.size;
	await auth.$context;
	snap("await $context", a1b, f1b);
	const a2 = alloc(),
		f2 = files.size;
	await auth.api.getSession({ headers: new Headers() });
	snap("first getSession", a2, f2);
	const a3 = alloc(),
		f3 = files.size;
	await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
	snap("first handler", a3, f3);
	const a4 = alloc();
	await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
	snap("second handler", a4, files.size);
}
if (process.env.LIST_MODULES)
	for (const [u, n] of process.env.LIST_MODULES === "order"
		? [...files]
		: [...files].sort((a, b) => b[1] - a[1]))
		console.error(
			n,
			u
				.replace(/.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, "")
				.replace(/.*\/packages\//, "@ws/"),
		);
console.log(JSON.stringify({ scenario, ...res }));
