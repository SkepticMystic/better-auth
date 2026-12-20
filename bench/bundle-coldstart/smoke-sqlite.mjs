import { DatabaseSync } from "node:sqlite";
import { betterAuth } from "better-auth";

const auth = betterAuth({
	baseURL: "http://localhost:3000",
	secret: "x".repeat(40),
	database: new DatabaseSync(":memory:"),
	emailAndPassword: { enabled: true },
	telemetry: { enabled: true, debug: true },
});
const ctx = await auth.$context;
await ctx.runMigrations();
const r = await auth.api.signUpEmail({
	body: { email: "a@b.co", password: "password123", name: "a" },
	returnHeaders: true,
});
const s = await auth.api.getSession({
	headers: new Headers({ cookie: r.headers.get("set-cookie").split(";")[0] }),
});
console.log("adapter", ctx.adapter.id, "user", s?.user?.email);
