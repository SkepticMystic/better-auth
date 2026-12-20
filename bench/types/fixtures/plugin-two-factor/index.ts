import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import { twoFactorClient } from "better-auth/client/plugins";
import { twoFactor } from "better-auth/plugins";

export const auth = betterAuth({
	plugins: [twoFactor()],
});

export const authClient = createAuthClient({
	plugins: [twoFactorClient()],
});

export async function server(headers: Headers) {
	await auth.api.enableTwoFactor({ body: { password: "p" }, headers });
	await auth.api.verifyTOTP({ body: { code: "123456" }, headers });
}

export async function client() {
	await authClient.twoFactor.enable({ password: "p" });
	await authClient.twoFactor.verifyTotp({ code: "123456" });
	await authClient.twoFactor.sendOtp();
}
