import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AppSidebar } from "@/components/AppSidebar";
import { AppTopbar } from "@/components/AppTopbar";
import { SessionGuard } from "@/components/SessionGuard";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { auth } from "@/lib/auth";
import { BillingProvider } from "@/lib/billing";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
	const session = await auth();
	if (!session) redirect("/login");

	return (
		<BillingProvider>
			<SessionGuard />
			<SidebarProvider>
				<Suspense>
					<AppSidebar />
				</Suspense>
				{/* min-w-0: the board scrolls inside the page instead of widening it (tablets) */}
				<SidebarInset className="min-w-0">
					<AppTopbar />
					<main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-2 sm:px-6 lg:px-8">
						{children}
					</main>
				</SidebarInset>
			</SidebarProvider>
		</BillingProvider>
	);
}
