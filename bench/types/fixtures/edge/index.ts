import type { BetterAuthClientPlugin, BetterAuthPlugin } from "better-auth";
import { betterAuth } from "better-auth";
import { createAuthEndpoint } from "better-auth/api";
import { createAuthClient, InferAuth } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { genericOAuth } from "better-auth/plugins";
import * as z from "zod";

const edgePlugin = () =>
	({
		id: "edge",
		endpoints: {
			edgeAction: createAuthEndpoint(
				"/edge/do-thing",
				{
					method: "POST",
					body: z.object({ count: z.number(), note: z.string().optional() }),
					error: z.object({ code: z.literal("EDGE"), retryAfter: z.number() }),
				},
				async (ctx) => ({ ok: true as const, count: ctx.body.count }),
			),
			edgeQuery: createAuthEndpoint(
				"/edge/lookup",
				{ method: "GET", query: z.object({ id: z.string() }) },
				async (ctx) => ({ id: ctx.query.id, found: false }),
			),
			edgeOptionalQuery: createAuthEndpoint(
				"/edge/search",
				{
					method: "GET",
					query: z.object({ q: z.string().optional() }).optional(),
				},
				async () => [] as string[],
			),
			edgeParams: createAuthEndpoint(
				"/edge/item/:itemId",
				{ method: "GET" },
				async (ctx) => ({ itemId: ctx.params.itemId }),
			),
			edgeNotAction: createAuthEndpoint(
				"/edge/hidden",
				{ method: "POST", metadata: { isAction: false } },
				async () => ({ hidden: true }),
			),
			edgeHttpOnly: createAuthEndpoint(
				"/edge/http-only",
				{ method: "GET", metadata: { scope: "http" } },
				async () => ({ http: true }),
			),
			edgeServerScope: createAuthEndpoint(
				"/edge/server-scope",
				{ method: "POST", metadata: { scope: "server" } },
				async () => ({ server: true }),
			),
			edgeServerOnly: createAuthEndpoint.serverOnly(
				{ method: "POST", body: z.object({ secret: z.string() }) },
				async (ctx) => ({ secret: ctx.body.secret.length }),
			),
			edgeNoBody: createAuthEndpoint(
				"/edge/ping",
				{ method: "POST" },
				async () => "pong" as const,
			),
			edgeUnion: createAuthEndpoint(
				"/edge/union",
				{
					method: "POST",
					body: z.union([
						z.object({ kind: z.literal("a"), a: z.string() }),
						z.object({ kind: z.literal("b"), b: z.number() }),
					]),
				},
				async (ctx) => ctx.body,
			),
		},
	}) satisfies BetterAuthPlugin;

export const auth = betterAuth({
	emailAndPassword: { enabled: true },
	user: {
		additionalFields: { nickname: { type: "string", required: false } },
	},
	plugins: [
		edgePlugin(),
		genericOAuth({
			config: [
				{ providerId: "acme-sso", clientId: "id", discoveryUrl: "https://x" },
				{ providerId: "corp", clientId: "id", discoveryUrl: "https://y" },
			],
		}),
	],
});

const edgeClient = () =>
	({
		id: "edge",
		$InferServerPlugin: {} as ReturnType<typeof edgePlugin>,
	}) satisfies BetterAuthClientPlugin;

export const authClient = createAuthClient({
	$InferAuth: InferAuth<typeof auth>(),
	fetchOptions: { throw: true },
	plugins: [edgeClient(), inferAdditionalFields<typeof auth>()],
});

export async function server(headers: Headers) {
	await auth.api.edgeAction({ body: { count: 1 } });
	await auth.api.edgeQuery({ query: { id: "1" } });
	await auth.api.edgeServerOnly({ body: { secret: "s" } });
	await auth.api.signInSocial({ body: { provider: "corp" }, headers });
}

export async function client() {
	const res = await authClient.edge.doThing({ count: 1 });
	await authClient.edge.lookup({ query: { id: "1" } });
	await authClient.edge.search();
	await authClient.edge.item[":itemid"]({
		fetchOptions: { params: { itemId: "x" } },
	});
	await authClient.edge.ping();
	await authClient.edge.union({ kind: "a", a: "x" });
	await authClient.signIn.social({ provider: "acme-sso" });
	await authClient.updateUser({ nickname: "n" });
	const session = await authClient.getSession();
	return [res.count, session?.user.nickname];
}
