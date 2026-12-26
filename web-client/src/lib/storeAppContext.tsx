"use client";

import { createContext, useContext } from "react";

/** The store app the page is open in; null in the browser. */
export type StoreApp = "android" | "ios" | null;

const StoreAppContext = createContext<StoreApp>(null);

/** Provides the server's store-app check (lib/storeApp.ts) to client components. */
export function StoreAppProvider({ value, children }: { value: StoreApp; children: React.ReactNode }) {
	return <StoreAppContext.Provider value={value}>{children}</StoreAppContext.Provider>;
}

/** True inside a store app, where buying credits is hidden. */
export function useInStoreApp() {
	return useContext(StoreAppContext) !== null;
}

/** True inside the iOS app, which also has no third-party sign-in. */
export function useInIosApp() {
	return useContext(StoreAppContext) === "ios";
}
