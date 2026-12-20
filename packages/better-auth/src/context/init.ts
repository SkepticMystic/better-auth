import { BetterAuthError } from "@better-auth/core/error";
import { getAdapter } from "../db/adapter-kysely";
import type { BetterAuthOptions } from "../types";
import { createAuthContext } from "./create-context";

export const init = async (options: BetterAuthOptions) => {
	const adapter = await getAdapter(options);

	// Kysely dialect detection is only needed for direct database instances
	// (adapter functions are reported as "adapter" and never reach it), so the
	// Kysely adapter and `kysely` itself are loaded only in that case.
	const getKyselyDatabaseType =
		options.database && typeof options.database !== "function"
			? (await import("@better-auth/kysely-adapter")).getKyselyDatabaseType
			: () => null;

	// Get database type using Kysely's dialect detection
	const getDatabaseType = (database: BetterAuthOptions["database"]) =>
		getKyselyDatabaseType(database) || "unknown";

	// Use base context creation
	const ctx = await createAuthContext(adapter, options, getDatabaseType);

	// Add runMigrations with Kysely support
	ctx.runMigrations = async function () {
		// only run migrations if database is provided and it's not an adapter
		if (!options.database || "updateMany" in options.database) {
			throw new BetterAuthError(
				"Database is not provided or it's an adapter. Migrations are only supported with a database instance.",
			);
		}
		const { getMigrations } = await import("../db/get-migration");
		const { runMigrations } = await getMigrations(options);
		await runMigrations();
	};

	return ctx;
};
