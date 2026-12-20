export class BetterAuthError extends Error {
	constructor(message: string, options?: { cause?: unknown | undefined }) {
		super(message, options);
		this.name = "BetterAuthError";
		this.message = message;
		this.stack = "";
	}
}

// Kept in its own module so that importing `BetterAuthError` alone (as the
// client does) does not pull in `better-call/error`: a subclass declaration
// is not removable by bundlers once its module is included.
export { APIError } from "./api-error";
export { type APIErrorCode, BASE_ERROR_CODES } from "./codes";
