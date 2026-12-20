import { oauthProvider } from "@better-auth/oauth-provider";
import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import { jwt } from "better-auth/plugins";

export const auth = betterAuth({
	plugins: [
		jwt(),
		oauthProvider({ loginPage: "/sign-in", consentPage: "/consent" }),
	],
});

export const authClient = createAuthClient({
	plugins: [oauthProviderClient()],
});

export async function client() {
	await authClient.oauth2.consent({ accept: true });
	await authClient.oauth2.register({ redirect_uris: ["https://a.b/cb"] });
}
