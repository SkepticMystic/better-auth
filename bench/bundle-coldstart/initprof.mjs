// Allocation attribution (incl. collected objects) for betterAuth() + lazy init + first request, large plugin set.

import { writeFileSync } from "node:fs";
import { Session } from "node:inspector/promises";

const { betterAuth } = await import("better-auth");
const { memoryAdapter } = await import("better-auth/adapters/memory");
const P = await import("better-auth/plugins");
const { passkey } = await import("@better-auth/passkey");
const { apiKey } = await import("@better-auth/api-key");
await import("@opentelemetry/api").catch(() => {});
const s = new Session();
s.connect();
await s.post("HeapProfiler.startSampling", {
	samplingInterval: 256,
	includeObjectsCollectedByMajorGC: true,
	includeObjectsCollectedByMinorGC: true,
});
const phase = process.argv[2] ?? "all";
const plugins = [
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
const auth = betterAuth({
	baseURL: "http://localhost:3000",
	secret: "x".repeat(40),
	database: memoryAdapter({}),
	emailAndPassword: { enabled: true },
	plugins,
	telemetry: { enabled: false },
	logger: { disabled: true },
});
if (phase !== "ctor") {
	await auth.$context;
	await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
}
const { profile } = await s.post("HeapProfiler.stopSampling");
writeFileSync(`prof/init-${phase}.heapprofile`, JSON.stringify(profile));
