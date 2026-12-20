import { createAuthClient } from "better-auth/svelte";
export const c = createAuthClient({ baseURL: "http://localhost:3000" });
