import { apiKey } from "@better-auth/api-key";
import { apiKeyClient } from "@better-auth/api-key/client";
import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";

export const auth = betterAuth({
	plugins: [apiKey()],
});

export const authClient = createAuthClient({
	plugins: [apiKeyClient()],
});

export async function server(headers: Headers) {
	const key = await auth.api.createApiKey({ body: { name: "k" }, headers });
	await auth.api.verifyApiKey({ body: { key: key.key } });
	await auth.api.listApiKeys({ headers });
}

export async function client() {
	const { data } = await authClient.apiKey.create({ name: "k" });
	await authClient.apiKey.list();
	return data?.key;
}
