import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type BackendUser = {
	id: string;
	email: string;
	name: string | null;
	email_verified: boolean;
};

type BackendAuthResponse = {
	token: string;
	user: BackendUser;
};

async function loginAtBackend(
	email: string,
	password: string,
): Promise<BackendAuthResponse | null> {
	const res = await fetch(`${API_URL}/auth/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password }),
	});
	if (!res.ok) {
		if (res.status === 401 || res.status === 403) return null;
		throw new Error(`backend login failed: ${res.status}`);
	}
	return (await res.json()) as BackendAuthResponse;
}

async function oauthUpsertAtBackend(profile: {
	email: string;
	name?: string | null;
	image?: string | null;
}): Promise<BackendAuthResponse | null> {
	const secret = process.env.AUTH_SHARED_SECRET;
	if (!secret) {
		console.warn("AUTH_SHARED_SECRET not set; cannot upsert OAuth user");
		return null;
	}
	const res = await fetch(`${API_URL}/auth/oauth-upsert`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"x-auth-secret": secret,
		},
		body: JSON.stringify({
			email: profile.email,
			name: profile.name ?? null,
			image: profile.image ?? null,
		}),
	});
	if (!res.ok) return null;
	return (await res.json()) as BackendAuthResponse;
}

const providers: NextAuthConfig["providers"] = [
	Credentials({
		credentials: {
			email: { type: "email" },
			password: { type: "password" },
		},
		async authorize(credentials) {
			const email = credentials?.email as string | undefined;
			const password = credentials?.password as string | undefined;
			if (!email || !password) return null;
			const resp = await loginAtBackend(email, password);
			if (!resp) return null;
			return {
				id: resp.user.id,
				email: resp.user.email,
				name: resp.user.name ?? undefined,
				backendJwt: resp.token,
			};
		},
	}),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
	providers.push(
		Google({
			clientId: process.env.AUTH_GOOGLE_ID,
			clientSecret: process.env.AUTH_GOOGLE_SECRET,
		}),
	);
}

if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
	providers.push(
		GitHub({
			clientId: process.env.AUTH_GITHUB_ID,
			clientSecret: process.env.AUTH_GITHUB_SECRET,
		}),
	);
}

// Personal Microsoft accounts carry no email_verified: the address is theirs
// in the consumer tenant; for work/school accounts only when the tenant says
// the domain is verified (optional claim xms_edov, enabled on the Entra app).
const MS_CONSUMER_TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad";

if (process.env.AUTH_MICROSOFT_ENTRA_ID_ID && process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET) {
	providers.push(
		MicrosoftEntraID({
			clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID,
			clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET,
			// /common: personal and work/school accounts (Auth.js re-reads the issuer from the token's tid)
			issuer: "https://login.microsoftonline.com/common/v2.0",
			authorization: { params: { scope: "openid profile email", prompt: "select_account" } },
			// no Graph photo: it would land base64 in the session cookie
			profile(p) {
				const verified = p.tid === MS_CONSUMER_TENANT || (p.xms_edov as unknown) === true || (p.xms_edov as unknown) === "1";
				return { id: p.sub, name: p.name ?? null, email: verified ? (p.email ?? null) : null, image: null };
			},
		}),
	);
}

// Session policy (OWASP session management, NIST 800-63B AAL1):
// - idle: the session cookie lasts 7 days and slides with each visit;
// - absolute: 30 days from sign-in, then the user signs in again;
// - the API token the browser sees lives one day and is renewed here, on the
//   server, from the encrypted cookie (never by the browser itself).
const IDLE_SECONDS = 60 * 60 * 24 * 7;
const ABSOLUTE_SECONDS = 60 * 60 * 24 * 30;
const RENEW_WITHIN_SECONDS = 60 * 60 * 12;

/** The `exp`/`iat` claims of the backend token (signature is the API's job). */
function claimsOf(jwt: string): { exp?: number; iat?: number; auth_time?: number } {
	try {
		const part = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
		return JSON.parse(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), "=")));
	} catch {
		return {};
	}
}

/** A fresh backend token, null when the session is over, undefined when the API can't be reached. */
async function renewAtBackend(userId: string, authTime: number): Promise<string | null | undefined> {
	const secret = process.env.AUTH_SHARED_SECRET;
	if (!secret) return undefined;
	try {
		const res = await fetch(`${API_URL}/auth/session-token`, {
			method: "POST",
			headers: { "Content-Type": "application/json", "x-auth-secret": secret },
			body: JSON.stringify({ user_id: userId, auth_time: authTime }),
		});
		if (res.status === 401) return null;
		if (!res.ok) return undefined;
		return ((await res.json()) as { token: string }).token;
	} catch {
		return undefined;
	}
}

export const authConfig: NextAuthConfig = {
	providers,
	session: { strategy: "jwt", maxAge: IDLE_SECONDS },
	pages: { signIn: "/login" },
	callbacks: {
		async signIn({ user, account }) {
			if (!account || account.provider === "credentials") return true;
			const email = user.email;
			if (!email) return false;
			const resp = await oauthUpsertAtBackend({
				email,
				name: user.name,
				image: user.image,
			});
			if (!resp) return false;
			user.id = resp.user.id;
			// Attach the backend-issued JWT to the user object so the jwt callback can pick it up
			(user as unknown as { backendJwt?: string }).backendJwt = resp.token;
			return true;
		},
		async jwt({ token, user }) {
			const now = Math.floor(Date.now() / 1000);
			if (user) {
				token.userId = user.id as string;
				token.email = user.email as string;
				token.authTime = now;
				// Carry the backend-issued JWT forward into the session token
				const backendJwt = (user as unknown as { backendJwt?: string }).backendJwt;
				if (backendJwt) token.backendJwt = backendJwt;
				return token;
			}
			const userId = token.userId as string | undefined;
			const backendJwt = token.backendJwt as string | undefined;
			if (!userId || !backendJwt) return null;

			const claims = claimsOf(backendJwt);
			// Sessions from before the 30-day cap count from their token's issue time.
			const authTime = (token.authTime as number | undefined) ?? claims.auth_time ?? claims.iat ?? now;
			token.authTime = authTime;
			// Returning null ends the session: Auth.js clears the cookie.
			if (now - authTime > ABSOLUTE_SECONDS) return null;

			if ((claims.exp ?? 0) - now < RENEW_WITHIN_SECONDS) {
				const fresh = await renewAtBackend(userId, authTime);
				if (fresh === null) return null;
				// API unreachable: keep the current token and try again next time.
				if (fresh) token.backendJwt = fresh;
			}
			return token;
		},
		async session({ session, token }) {
			if (token.userId) session.user.id = token.userId as string;
			if (token.backendJwt) {
				(session as unknown as { backendJwt?: string }).backendJwt =
					token.backendJwt as string;
			}
			return session;
		},
	},
	trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
