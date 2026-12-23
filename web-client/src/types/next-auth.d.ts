import type { DefaultSession } from "next-auth";

declare module "next-auth" {
	interface Session {
		user: { id: string } & DefaultSession["user"];
		backendJwt?: string;
	}
}

declare module "next-auth/jwt" {
	interface JWT {
		userId?: string;
		backendJwt?: string;
		/** Sign-in time (epoch seconds): the session ends 30 days after it. */
		authTime?: number;
	}
}
