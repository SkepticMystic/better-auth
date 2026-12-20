import v8 from "node:v8";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";

const auth = betterAuth({
	baseURL: "http://localhost:3000",
	secret: "x".repeat(40),
	database: memoryAdapter({}),
	emailAndPassword: { enabled: true },
	telemetry: { enabled: false },
	logger: { disabled: true },
});
const path = process.argv[2] ?? "/ok";
for (let i = 0; i < 50; i++)
	await auth.handler(new Request("http://localhost:3000/api/auth" + path));
const N = 500;
const a = v8.getHeapStatistics().total_allocated_bytes;
for (let i = 0; i < N; i++)
	await auth.handler(new Request("http://localhost:3000/api/auth" + path));
console.log(
	path,
	"alloc/req",
	Math.round((v8.getHeapStatistics().total_allocated_bytes - a) / N),
);
for (let i = 0; i < N; i++)
	await auth.api.getSession({ headers: new Headers() });
const b = v8.getHeapStatistics().total_allocated_bytes;
for (let i = 0; i < N; i++)
	await auth.api.getSession({ headers: new Headers() });
console.log(
	"api.getSession alloc/call",
	Math.round((v8.getHeapStatistics().total_allocated_bytes - b) / N),
);
