// Call counts (V8 precise coverage) of init-related functions during betterAuth() + $context + first 2 requests.
import { Session } from "node:inspector/promises";

const { betterAuth } = await import("better-auth");
const { memoryAdapter } = await import("better-auth/adapters/memory");
const P = await import("better-auth/plugins");
const { passkey } = await import("@better-auth/passkey");
const { apiKey } = await import("@better-auth/api-key");
const s = new Session();
s.connect();
await s.post("Profiler.enable");
await s.post("Profiler.startPreciseCoverage", {
	callCount: true,
	detailed: false,
});
await s.post("Profiler.takePreciseCoverage"); // reset counters after import
const large = process.argv[2] !== "minimal";
const plugins = large
	? [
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
		]
	: [];
const auth = betterAuth({
	baseURL: "http://localhost:3000",
	secret: "x".repeat(40),
	database: memoryAdapter({}),
	emailAndPassword: { enabled: true },
	plugins,
	telemetry: { enabled: false },
	logger: { disabled: true },
});
const phases = {};
const take = async (label) => {
	const { result } = await s.post("Profiler.takePreciseCoverage");
	const m = {};
	for (const sc of result)
		for (const f of sc.functions) {
			const c = f.ranges[0].count;
			if (c && f.functionName) {
				const k =
					f.functionName +
					" " +
					sc.url
						.replace(/.*node_modules\/\.pnpm\/[^/]+\/node_modules\//, "")
						.replace(/.*\/packages\//, "@ws/")
						.replace(/\/dist\//, "/");
				m[k] = (m[k] ?? 0) + c;
			}
		}
	phases[label] = m;
};
await take("betterAuth()");
await auth.$context;
await take("$context");
await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
await take("request 1");
await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
await take("request 2");
const pick =
	/^(getAuthTables|buildAuthTables|getEndpoints|toAuthEndpoints|createRouter|router|createEndpoint|createAuthEndpoint|addRoute|createRou3Router|object|\$constructor|init|RegExp|getPluginSchema|mergeSchema|createInternalAdapter|createAdapterFactory|getTrustedOrigins|createAuthContext|defu) /;
const keys = new Set(
	Object.values(phases)
		.flatMap((m) => Object.keys(m))
		.filter((k) => pick.test(k)),
);
console.log(
	["fn".padEnd(60), ...Object.keys(phases).map((p) => p.padStart(13))].join(""),
);
for (const k of [...keys].sort())
	console.log(
		[
			k.slice(0, 60).padEnd(60),
			...Object.values(phases).map((m) => String(m[k] ?? 0).padStart(13)),
		].join(""),
	);
