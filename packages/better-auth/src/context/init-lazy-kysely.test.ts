import { memoryAdapter } from "@better-auth/memory-adapter";
import { describe, expect, it, vi } from "vitest";

// Any import of the Kysely adapter (which loads `kysely`) fails this file.
vi.mock("@better-auth/kysely-adapter", () => {
	throw new Error("@better-auth/kysely-adapter must not be loaded");
});

describe("init with an adapter function", () => {
	it("does not load the Kysely adapter", async () => {
		const { init } = await import("./init");
		const ctx = await init({
			baseURL: "http://localhost:3000",
			database: memoryAdapter({}),
		});

		expect(ctx.adapter.id).toBe("memory");
	});
});
