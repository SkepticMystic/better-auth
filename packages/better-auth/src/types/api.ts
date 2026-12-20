import type { PrettifyDeep, UnionToIntersection } from "../types/helper";

/**
 * The parts of a better-call endpoint that the API inference helpers below
 * read: `path` and `options.metadata`.
 *
 * Testing against this shape instead of better-call's generic `Endpoint`
 * type spares the checker a structural comparison of every endpoint against
 * `Endpoint`, in particular of each overloaded call signature against
 * better-call's handler type and of the options against the full
 * `EndpointOptions` union. The call signature is not part of the shape; the
 * return type is read with {@link EndpointReturn} where it is needed.
 * `path` and `options.method` are required on purpose: an all-optional
 * (weak) shape would match any value and silently change which endpoints
 * are inferred.
 */
interface EndpointShape {
	path: string;
	options: {
		method: unknown;
		metadata?: unknown;
	};
}

/**
 * The return type of an endpoint's call signature (the last overload, like
 * `ReturnType`).
 */
type EndpointReturn<E> = E extends (...args: never[]) => infer R ? R : never;

export type FilteredAPI<API> = Omit<
	API,
	API extends { [key in infer K]: EndpointShape }
		? K extends string
			? K extends "getSession"
				? never
				: API[K]["options"]["metadata"] extends
							| { isAction: false }
							| { scope: "http" }
					? K
					: never
			: never
		: never
>;

export type InferSessionAPI<API> = API extends {
	[key: string]: infer E;
}
	? UnionToIntersection<
			E extends EndpointShape
				? E["path"] extends "/get-session"
					? {
							getSession: <
								R extends boolean,
								H extends boolean = false,
							>(context: {
								headers: Headers;
								query?:
									| {
											disableCookieCache?: boolean;
											disableRefresh?: boolean;
									  }
									| undefined;
								asResponse?: R | undefined;
								returnHeaders?: H | undefined;
							}) => false extends R
								? H extends true
									? Promise<{
											headers: Headers;
											response: PrettifyDeep<Awaited<EndpointReturn<E>>> | null;
										}>
									: Promise<PrettifyDeep<Awaited<EndpointReturn<E>>> | null>
								: Promise<Response>;
						}
					: never
				: never
		>
	: never;

export type InferAPI<API> = InferSessionAPI<API> & FilteredAPI<API>;
