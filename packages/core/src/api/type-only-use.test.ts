import { createMiddleware } from "better-call";
import { describe, expect, it } from "vitest";
import { createAuthEndpoint, createAuthMiddleware } from "./index";

/** The middleware list better-call runs before the handler. */
const runtimeUse = (target: { options: object }) =>
	(target.options as { use?: unknown[] }).use;

describe("type-only context middlewares", () => {
	it("are not run by auth endpoints and middlewares", async () => {
		const endpoint = createAuthEndpoint(
			"/type-only-use",
			{ method: "GET" },
			async (ctx) => ctx.context,
		);
		const middleware = createAuthMiddleware(async () => {});
		expect(runtimeUse(endpoint)).toEqual([]);
		expect(runtimeUse(middleware)).toEqual([]);

		const context = { secret: "shared" };
		const response = await endpoint({ context } as never);
		expect(response).toBe(context);
	});

	it("keeps middlewares an endpoint declares", async () => {
		const declared = createMiddleware(async () => ({ declared: true }));
		const endpoint = createAuthEndpoint(
			"/type-only-use-declared",
			{ method: "GET", use: [declared] },
			async (ctx) => ctx.context,
		);
		expect(runtimeUse(endpoint)).toEqual([declared]);
		const response = await endpoint({ context: {} } as never);
		expect(response).toEqual({ declared: true });
	});
});
