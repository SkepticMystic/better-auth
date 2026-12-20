import { apiKeyClient } from "@better-auth/api-key/client";
import { passkeyClient } from "@better-auth/passkey/client";
import {
	adminClient,
	emailOTPClient,
	inferAdditionalFields,
	jwtClient,
	magicLinkClient,
	multiSessionClient,
	organizationClient,
	twoFactorClient,
	usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
export const c = createAuthClient({
	baseURL: "http://localhost:3000",
	plugins: [
		organizationClient(),
		adminClient(),
		twoFactorClient(),
		magicLinkClient(),
		emailOTPClient(),
		usernameClient(),
		passkeyClient(),
		apiKeyClient(),
		jwtClient(),
		multiSessionClient(),
		inferAdditionalFields({ user: { role: { type: "string" } } }),
	],
});
