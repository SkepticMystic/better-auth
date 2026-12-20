import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";

export const auth = betterAuth({
	emailAndPassword: { enabled: true },
});

export const authClient = createAuthClient();

export async function server(headers: Headers) {
	await auth.api.signUpEmail({
		body: { email: "a@b.c", password: "password", name: "a" },
	});
	await auth.api.signInEmail({
		body: { email: "a@b.c", password: "password" },
	});
	const session = await auth.api.getSession({ headers });
	return session?.user.id;
}

export async function client() {
	await authClient.signUp.email({
		email: "a@b.c",
		password: "password",
		name: "a",
	});
	await authClient.signIn.email({ email: "a@b.c", password: "password" });
	const { data } = await authClient.getSession();
	await authClient.updateUser({ name: "b" });
	await authClient.signOut();
	return data?.user.id;
}
