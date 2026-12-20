import { apiKey } from "@better-auth/api-key";
import { apiKeyClient } from "@better-auth/api-key/client";
import { oauthProvider } from "@better-auth/oauth-provider";
import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { passkey } from "@better-auth/passkey";
import { passkeyClient } from "@better-auth/passkey/client";
import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import {
	adminClient,
	anonymousClient,
	customSessionClient,
	emailOTPClient,
	inferAdditionalFields,
	jwtClient,
	magicLinkClient,
	multiSessionClient,
	organizationClient,
	phoneNumberClient,
	twoFactorClient,
	usernameClient,
} from "better-auth/client/plugins";
import {
	admin,
	anonymous,
	bearer,
	customSession,
	emailOTP,
	jwt,
	magicLink,
	multiSession,
	openAPI,
	organization,
	phoneNumber,
	twoFactor,
	username,
} from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import {
	adminAc as adminDefaultAc,
	defaultStatements as adminStatements,
	userAc,
} from "better-auth/plugins/admin/access";
import {
	adminAc,
	memberAc,
	defaultStatements as orgStatements,
	ownerAc,
} from "better-auth/plugins/organization/access";

const orgAc = createAccessControl({
	...orgStatements,
	project: ["create", "update", "delete"],
	billing: ["read", "update"],
} as const);

const orgRoles = {
	owner: orgAc.newRole({
		...ownerAc.statements,
		project: ["create", "update", "delete"],
		billing: ["read", "update"],
	}),
	admin: orgAc.newRole({
		...adminAc.statements,
		project: ["create", "update"],
	}),
	member: orgAc.newRole({ ...memberAc.statements, project: ["create"] }),
	auditor: orgAc.newRole({ billing: ["read"] }),
};

const userAccess = createAccessControl({
	...adminStatements,
	report: ["view", "export"],
} as const);

const userRoles = {
	admin: userAccess.newRole({
		...adminDefaultAc.statements,
		report: ["view", "export"],
	}),
	user: userAccess.newRole({ ...userAc.statements }),
	analyst: userAccess.newRole({ report: ["view"] }),
};

const options = {
	emailAndPassword: { enabled: true },
	user: {
		additionalFields: {
			locale: { type: "string", required: false, defaultValue: "en" },
			plan: { type: "string", required: true, input: false },
			onboarded: { type: "boolean", required: false },
		},
	},
	session: {
		additionalFields: {
			deviceName: { type: "string", required: false },
		},
	},
	plugins: [
		organization({
			ac: orgAc,
			roles: orgRoles,
			teams: { enabled: true },
			dynamicAccessControl: { enabled: true },
		}),
		admin({ ac: userAccess, roles: userRoles }),
		twoFactor(),
		username(),
		magicLink({ sendMagicLink: async () => {} }),
		emailOTP({ sendVerificationOTP: async () => {} }),
		phoneNumber({ sendOTP: async () => {} }),
		jwt(),
		bearer(),
		multiSession(),
		openAPI(),
		anonymous(),
		apiKey(),
		passkey(),
		oauthProvider({ loginPage: "/sign-in", consentPage: "/consent" }),
	],
} satisfies Parameters<typeof betterAuth>[0];

export const auth = betterAuth({
	...options,
	plugins: [
		...options.plugins,
		customSession(async ({ user, session }) => {
			return { user: { ...user, tier: "gold" as const }, session };
		}, options),
	],
});

export const authClient = createAuthClient({
	plugins: [
		inferAdditionalFields<typeof auth>(),
		customSessionClient<typeof auth>(),
		organizationClient({
			ac: orgAc,
			roles: orgRoles,
			teams: { enabled: true },
			dynamicAccessControl: { enabled: true },
		}),
		adminClient({ ac: userAccess, roles: userRoles }),
		twoFactorClient(),
		usernameClient(),
		magicLinkClient(),
		emailOTPClient(),
		phoneNumberClient(),
		jwtClient(),
		multiSessionClient(),
		anonymousClient(),
		apiKeyClient(),
		passkeyClient(),
		oauthProviderClient(),
	],
});

export async function server(headers: Headers) {
	await auth.api.signUpEmail({
		body: { email: "a@b.c", password: "password", name: "a", locale: "de" },
	});
	await auth.api.signInEmail({
		body: { email: "a@b.c", password: "password" },
	});
	const session = await auth.api.getSession({ headers });
	await auth.api.updateUser({ headers, body: { onboarded: true } });
	await auth.api.signOut({ headers });
	await auth.api.listSessions({ headers });
	const org = await auth.api.createOrganization({
		body: { name: "Acme", slug: "acme" },
		headers,
	});
	await auth.api.listOrganizations({ headers });
	await auth.api.getFullOrganization({
		headers,
		query: { organizationId: "1" },
	});
	await auth.api.createInvitation({
		headers,
		body: { email: "b@b.c", role: "auditor", organizationId: "1" },
	});
	await auth.api.hasPermission({
		headers,
		body: { permissions: { project: ["create"] } },
	});
	await auth.api.createTeam({ headers, body: { name: "core" } });
	await auth.api.listOrgRoles({ headers });
	await auth.api.listUsers({ headers, query: { limit: 10 } });
	await auth.api.banUser({ headers, body: { userId: "1" } });
	await auth.api.setRole({ headers, body: { userId: "1", role: "analyst" } });
	await auth.api.userHasPermission({
		body: { userId: "1", permissions: { report: ["export"] } },
	});
	await auth.api.enableTwoFactor({ body: { password: "p" }, headers });
	await auth.api.verifyTOTP({ body: { code: "123456" }, headers });
	await auth.api.signInUsername({ body: { username: "a", password: "p" } });
	await auth.api.signInMagicLink({ body: { email: "a@b.c" }, headers });
	await auth.api.sendVerificationOTP({
		body: { email: "a@b.c", type: "sign-in" },
	});
	await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: "+100" } });
	await auth.api.getToken({ headers });
	await auth.api.listDeviceSessions({ headers });
	await auth.api.signInAnonymous();
	const key = await auth.api.createApiKey({ body: { name: "k" }, headers });
	await auth.api.verifyApiKey({ body: { key: key.key } });
	await auth.api.listPasskeys({ headers });
	await auth.api.getOAuthServerConfig();
	return { session, org };
}

export async function client() {
	await authClient.signUp.email({
		email: "a@b.c",
		password: "password",
		name: "a",
		locale: "de",
	});
	await authClient.signIn.email({ email: "a@b.c", password: "password" });
	await authClient.signIn.social({ provider: "github" });
	const { data } = await authClient.getSession();
	await authClient.updateUser({ onboarded: true });
	await authClient.signOut();
	await authClient.listSessions();
	await authClient.organization.create({ name: "Acme", slug: "acme" });
	await authClient.organization.inviteMember({
		email: "a@b.c",
		role: "auditor",
	});
	await authClient.organization.list();
	await authClient.organization.getFullOrganization();
	await authClient.organization.createTeam({ name: "core" });
	await authClient.organization.hasPermission({
		permissions: { project: ["create"] },
	});
	authClient.organization.checkRolePermission({
		role: "auditor",
		permissions: { billing: ["read"] },
	});
	await authClient.organization.createRole({
		role: "ops",
		permission: { project: ["update"] },
	});
	await authClient.admin.listUsers({ query: { limit: 10 } });
	await authClient.admin.banUser({ userId: "1" });
	await authClient.admin.setRole({ userId: "1", role: "analyst" });
	await authClient.admin.hasPermission({ permissions: { report: ["view"] } });
	await authClient.twoFactor.enable({ password: "p" });
	await authClient.twoFactor.verifyTotp({ code: "123456" });
	await authClient.signIn.username({ username: "a", password: "p" });
	await authClient.signIn.magicLink({ email: "a@b.c" });
	await authClient.emailOtp.sendVerificationOtp({
		email: "a@b.c",
		type: "sign-in",
	});
	await authClient.phoneNumber.sendOtp({ phoneNumber: "+100" });
	await authClient.token();
	await authClient.multiSession.listDeviceSessions();
	await authClient.signIn.anonymous();
	await authClient.apiKey.create({ name: "k" });
	await authClient.passkey.listUserPasskeys();
	await authClient.oauth2.consent({ accept: true });
	return data?.user.tier;
}
