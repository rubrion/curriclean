import "server-only";

import { headers } from "next/headers";

import type { StoreApp } from "@/lib/storeAppContext";

/**
 * Where the page is open: the browser (null) or a store app (curriclean-app/, a
 * Capacitor shell around this site), which appends "CurriCleanApp" to the web
 * view's user agent. The apps sell nothing: Google Play and the App Store only
 * allow digital purchases through their own billing, so credit top-ups stay on
 * the web, and credits bought there work in the apps.
 */
export async function storeApp(): Promise<StoreApp> {
	const ua = (await headers()).get("user-agent") ?? "";
	if (!/\bCurriCleanApp\b/.test(ua)) return null;
	return /Android/i.test(ua) ? "android" : "ios";
}

export async function inStoreApp(): Promise<boolean> {
	return (await storeApp()) !== null;
}
