import v8 from "node:v8";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { router } from "better-auth/api";

const P = await import("better-auth/plugins");
const large = process.argv[2] === "large";
const plugins = large
	? [
			P.organization(),
			P.admin(),
			P.twoFactor(),
			P.username(),
			P.jwt(),
			P.multiSession(),
			P.bearer(),
			P.anonymous(),
		]
	: [];
const options = {
	baseURL: "http://localhost:3000",
	secret: "x".repeat(40),
	database: memoryAdapter({}),
	emailAndPassword: { enabled: true },
	plugins,
	telemetry: { enabled: false },
	logger: { disabled: true },
};
const auth = betterAuth(options);
const ctx = await auth.$context;
for (let i = 0; i < 20; i++) router(ctx, options);
let a = v8.getHeapStatistics().total_allocated_bytes;
for (let i = 0; i < 200; i++) router(ctx, options);
const r = (v8.getHeapStatistics().total_allocated_bytes - a) / 200;
for (let i = 0; i < 50; i++)
	await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
a = v8.getHeapStatistics().total_allocated_bytes;
for (let i = 0; i < 200; i++)
	await auth.handler(new Request("http://localhost:3000/api/auth/ok"));
console.log(
	large ? "large" : "minimal",
	"router() alloc",
	Math.round(r),
	"handler(/ok) alloc",
	Math.round((v8.getHeapStatistics().total_allocated_bytes - a) / 200),
);
