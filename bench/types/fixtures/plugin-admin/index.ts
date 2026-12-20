import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import { adminClient } from "better-auth/client/plugins";
import { admin } from "better-auth/plugins";

export const auth = betterAuth({
	plugins: [admin()],
});

export const authClient = createAuthClient({
	plugins: [adminClient()],
});

export async function server(headers: Headers) {
	await auth.api.listUsers({ headers, query: { limit: 10 } });
	await auth.api.banUser({ headers, body: { userId: "1" } });
	await auth.api.setRole({ headers, body: { userId: "1", role: "admin" } });
}

export async function client() {
	await authClient.admin.listUsers({ query: { limit: 10 } });
	await authClient.admin.banUser({ userId: "1" });
	await authClient.admin.hasPermission({ permissions: { user: ["ban"] } });
}
