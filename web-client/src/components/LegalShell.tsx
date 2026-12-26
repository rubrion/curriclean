import Link from "next/link";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getT } from "@/i18n/server";

/** Simple public page frame for the privacy policy and account deletion; `wide` for guides. */
export async function LegalShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
	const t = await getT();
	const width = wide ? "max-w-5xl" : "max-w-3xl";
	return (
		<div className="min-h-svh">
			<header className={`mx-auto flex ${width} items-center justify-between px-4 py-6 sm:px-6`}>
				<Link href="/">
					<Logo />
				</Link>
				<div className="flex items-center gap-1">
					<LanguageSwitcher />
					<ThemeToggle />
				</div>
			</header>
			<main className={`mx-auto ${width} px-4 pb-16 sm:px-6`}>{children}</main>
			<footer className={`mx-auto flex ${width} flex-wrap gap-4 px-4 pb-10 text-sm text-muted-foreground sm:px-6`}>
				<Link href="/privacy" className="hover:text-foreground">
					{t("legal.privacy")}
				</Link>
				<Link href="/support" className="hover:text-foreground">
					{t("legal.support")}
				</Link>
				<Link href="/terms" className="hover:text-foreground">
					{t("legal.terms")}
				</Link>
				<Link href="/connect-ai" className="hover:text-foreground">
					{t("legal.ai")}
				</Link>
				<Link href="/delete-account" className="hover:text-foreground">
					{t("legal.deleteAccount")}
				</Link>
			</footer>
		</div>
	);
}
