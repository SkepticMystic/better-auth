import { decodeProtectedHeader } from "jose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getTestInstance } from "../../test-utils/test-instance";
import { jwt } from ".";
import type { Jwk } from "./types";

describe("jwt rotation", async () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("should rotate keys when expired", async () => {
		vi.useFakeTimers();
		const storage: Jwk[] = [];
		const { auth } = await getTestInstance({
			plugins: [
				jwt({
					jwks: {
						rotationInterval: 1, // 1 second
					},
					adapter: {
						getJwks: async () => storage,
						createJwk: async (data) => {
							const key = {
								...data,
								id: crypto.randomUUID(),
							};
							storage.push(key);
							return key;
						},
					},
				}),
			],
		});

		// First key creation
		await auth.api.signJWT({
			body: { payload: { sub: "user1" } },
		});
		expect(storage.length).toBe(1);
		const firstKey = storage[0];

		// Advance time past rotation interval
		vi.advanceTimersByTime(1100);

		// Second key creation (should rotate)
		await auth.api.signJWT({
			body: { payload: { sub: "user1" } },
		});
		expect(storage.length).toBe(2);
		const secondKey = storage[1];
		expect(secondKey!.id).not.toBe(firstKey!.id);

		vi.useRealTimers();
	});

	it("should return keys within grace period", async () => {
		vi.useFakeTimers();
		const storage: Jwk[] = [];
		const rotationInterval = 1; // 1 second
		const gracePeriod = 1; // 1 second

		const { auth } = await getTestInstance({
			plugins: [
				jwt({
					jwks: {
						rotationInterval,
						gracePeriod,
					},
					adapter: {
						getJwks: async () => storage,
						createJwk: async (data) => {
							const key = {
								...data,
								id: crypto.randomUUID(),
							};
							storage.push(key);
							return key;
						},
					},
				}),
			],
		});

		// Create first key
		await auth.api.signJWT({ body: { payload: { sub: "user1" } } });

		// Advance time past rotation interval but within grace period
		vi.advanceTimersByTime(1100);

		// Trigger rotation by signing
		await auth.api.signJWT({ body: { payload: { sub: "user1" } } });
		expect(storage.length).toBe(2);

		// Check JWKS endpoint
		const jwks = await auth.api.getJwks();
		expect(jwks.keys.length).toBe(2); // Both keys should be present

		// Advance time past grace period
		vi.advanceTimersByTime(1000);

		const jwksAfterGrace = await auth.api.getJwks();
		expect(jwksAfterGrace.keys.length).toBe(1); // First key should be gone
		expect(jwksAfterGrace.keys[0]?.kid).toBe(storage[1]!.id);

		vi.useRealTimers();
	});
});

describe("jwt signing key reuse", async () => {
	const storage: Jwk[] = [];
	const plugin = jwt({
		adapter: {
			getJwks: async () => storage,
			createJwk: async (data) => {
				const key = { ...data, id: crypto.randomUUID() };
				storage.push(key);
				return key;
			},
		},
	});
	const { auth } = await getTestInstance({ plugins: [plugin] });
	const sign = async (instance: typeof auth) => {
		const { token } = await instance.api.signJWT({
			body: { payload: { sub: "user1" } },
		});
		return decodeProtectedHeader(token).kid;
	};

	it("does not reuse a key imported under another secret", async () => {
		const kid = await sign(auth);
		expect(await sign(auth)).toBe(kid);

		const { auth: otherSecret } = await getTestInstance({
			secret: "another-secret-another-secret-0123456789",
			plugins: [plugin],
		});
		await expect(
			otherSecret.api.signJWT({ body: { payload: { sub: "user1" } } }),
		).rejects.toThrow("Failed to decrypt private key");
	});

	it("stops signing with a key once it is removed", async () => {
		const kid = await sign(auth);
		storage.length = 0;
		const next = await sign(auth);
		expect(next).not.toBe(kid);
		expect(storage.map((key) => key.id)).toEqual([next]);
	});
});

describe("jwt signing key reuse with versioned secrets", async () => {
	const storage: Jwk[] = [];
	const plugin = jwt({
		adapter: {
			getJwks: async () => storage,
			createJwk: async (data) => {
				const key = { ...data, id: crypto.randomUUID() };
				storage.push(key);
				return key;
			},
		},
	});
	const instance = (value: string) =>
		getTestInstance({ secrets: [{ version: 1, value }], plugins: [plugin] });
	const value = "versioned-secret-versioned-secret-0123456789";
	const sign = async ({ auth }: Awaited<ReturnType<typeof instance>>) => {
		const { token } = await auth.api.signJWT({
			body: { payload: { sub: "user1" } },
		});
		return decodeProtectedHeader(token).kid;
	};

	it("reuses the key in a new instance with the same secrets", async () => {
		const kid = await sign(await instance(value));
		// A new instance has its own secret config object with equal values.
		const second = await instance(value);
		const importKey = vi.spyOn(crypto.subtle, "importKey");
		expect(await sign(second)).toBe(kid);
		expect(importKey).not.toHaveBeenCalled();
		importKey.mockRestore();
	});

	it("does not reuse the key under other secrets", async () => {
		await sign(await instance(value));
		const other = await instance(`${value}-other`);
		await expect(sign(other)).rejects.toThrow("Failed to decrypt private key");
	});
});
