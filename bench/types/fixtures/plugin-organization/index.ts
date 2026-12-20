import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import { organizationClient } from "better-auth/client/plugins";
import { organization } from "better-auth/plugins";

export const auth = betterAuth({
	plugins: [organization()],
});

export const authClient = createAuthClient({
	plugins: [organizationClient()],
});

export async function server(headers: Headers) {
	const org = await auth.api.createOrganization({
		body: { name: "Acme", slug: "acme" },
		headers,
	});
	await auth.api.listOrganizations({ headers });
	await auth.api.getFullOrganization({
		headers,
		query: { organizationId: "1" },
	});
	return org?.id;
}

export async function client() {
	const { data } = await authClient.organization.create({
		name: "Acme",
		slug: "acme",
	});
	await authClient.organization.inviteMember({
		email: "a@b.c",
		role: "member",
	});
	await authClient.organization.list();
	return data?.id;
}
