"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";

import { UNAUTHORIZED_EVENT } from "@/lib/api";

/** Back to sign-in, then here again once signed in. */
function toLogin() {
	const back = window.location.pathname + window.location.search;
	window.location.replace(`/login?expired=1&callbackUrl=${encodeURIComponent(back)}`);
}

/**
 * Ends the app screen when the session does: the session expired (idle or
 * 30-day cap) or the API refused its token. A refused token first gets one
 * renewal through the session endpoint; only when that fails is the user sent
 * to sign in.
 */
export function SessionGuard() {
	const { status, update } = useSession();
	const renewing = useRef(false);

	useEffect(() => {
		if (status === "unauthenticated") toLogin();
	}, [status]);

	useEffect(() => {
		async function onUnauthorized() {
			if (renewing.current) return;
			renewing.current = true;
			try {
				// Runs the server's jwt callback: a new token, or null when the session is over.
				const session = await update();
				if (!session?.backendJwt) toLogin();
			} finally {
				renewing.current = false;
			}
		}
		window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
		return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
	}, [update]);

	return null;
}
