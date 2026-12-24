"use client";

import Script from "next/script";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";

import { useI18n } from "@/i18n/client";

/** Public site key of the Turnstile widget "CurriClean sign-up" (Cloudflare dashboard → Turnstile). */
export const TURNSTILE_SITEKEY = "0x4AAAAAAG_Noyh96ycDZYB9";

type WidgetId = string;
interface TurnstileApi {
	render: (
		container: HTMLElement,
		options: {
			sitekey: string;
			action: string;
			language?: string;
			theme?: "auto" | "light" | "dark";
			callback: (token: string) => void;
			"expired-callback"?: () => void;
			"error-callback"?: () => void;
		},
	) => WidgetId;
	reset: (widgetId: WidgetId) => void;
	remove: (widgetId: WidgetId) => void;
}

declare global {
	interface Window {
		turnstile?: TurnstileApi;
	}
}

export interface TurnstileHandle {
	/** A token is single-use: call after every submit, so a retry gets a fresh one. */
	reset: () => void;
}

/**
 * Cloudflare's bot check. Usually passes without the visitor doing anything;
 * calls onToken with a token for the API to verify, and with "" when it
 * expires or fails.
 */
export const Turnstile = forwardRef<TurnstileHandle, { action: string; onToken: (token: string) => void }>(function Turnstile(
	{ action, onToken },
	ref,
) {
	const { locale } = useI18n();
	const container = useRef<HTMLDivElement>(null);
	const widget = useRef<WidgetId | null>(null);
	const onTokenRef = useRef(onToken);
	onTokenRef.current = onToken;

	const render = useCallback(() => {
		if (!container.current || widget.current !== null || !window.turnstile) return;
		widget.current = window.turnstile.render(container.current, {
			sitekey: TURNSTILE_SITEKEY,
			action,
			language: locale === "pt" ? "pt-br" : "en",
			theme: "auto",
			callback: (token) => onTokenRef.current(token),
			"expired-callback": () => onTokenRef.current(""),
			"error-callback": () => onTokenRef.current(""),
		});
	}, [action, locale]);

	useImperativeHandle(ref, () => ({
		reset: () => {
			if (widget.current !== null) window.turnstile?.reset(widget.current);
			onTokenRef.current("");
		},
	}));

	useEffect(() => {
		// The script may already be loaded (navigating back to the page).
		render();
		return () => {
			if (widget.current !== null) window.turnstile?.remove(widget.current);
			widget.current = null;
		};
	}, [render]);

	return (
		<>
			<Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={render} />
			<div ref={container} className="flex min-h-[65px] justify-center" />
		</>
	);
});
