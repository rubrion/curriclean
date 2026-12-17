import { ArrowLeftRightIcon, BotIcon, CheckIcon, KanbanSquareIcon, LockKeyholeIcon } from "lucide-react";

import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

import type { GuideCopy } from "./copy";

/**
 * Your AI ⇄ CurriClean | sign-in boundary | your CurriClean. Cards and lines,
 * not an image: it follows the theme and reads as one sentence to screen readers.
 */
export function FlowDiagram({ g }: { g: GuideCopy }) {
	const f = g.flow;
	return (
		<div
			role="img"
			aria-label={`${f.ai} ⇄ ${f.link} ⇄ ${f.cc}: ${f.ccItems.join(", ")}. ${f.boundary}. ${f.app}: ${f.appItems.join(", ")}.`}
			className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1.2fr_auto_1fr]"
		>
			<Node icon={<BotIcon className="size-5" />} title={f.ai}>
				<p className="text-sm text-muted-foreground">{f.aiSub}</p>
			</Node>

			<Link label={f.link} />

			<Node icon={<Logo withWordmark={false} markClassName="h-5" />} title={f.cc} featured>
				<ul className="flex flex-col gap-1.5 text-sm">
					{f.ccItems.map((x) => (
						<li key={x} className="flex items-start gap-2">
							<CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
							{x}
						</li>
					))}
				</ul>
			</Node>

			<div className="flex items-center justify-center md:flex-col" aria-hidden>
				<span className="h-px w-full border-t border-dashed border-primary/50 md:h-full md:w-px md:border-t-0 md:border-l" />
				<span className="mx-2 flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-background px-3 py-1 text-xs font-medium text-primary md:mx-0 md:my-2 md:max-w-36 md:text-center">
					<LockKeyholeIcon className="size-3.5 shrink-0" />
					{f.boundary}
				</span>
				<span className="h-px w-full border-t border-dashed border-primary/50 md:h-full md:w-px md:border-t-0 md:border-l" />
			</div>

			<Node icon={<KanbanSquareIcon className="size-5" />} title={f.app}>
				<div className="flex flex-wrap gap-1.5">
					{f.appItems.map((x) => (
						<span key={x} className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
							{x}
						</span>
					))}
				</div>
			</Node>
		</div>
	);
}

function Node({
	icon,
	title,
	featured,
	children,
}: {
	icon: React.ReactNode;
	title: string;
	featured?: boolean;
	children: React.ReactNode;
}) {
	return (
		<div
			className={cn(
				"flex flex-col gap-3 rounded-2xl border bg-card p-5",
				featured && "border-primary/40 shadow-soft ring-1 ring-primary/10",
			)}
		>
			<div className="flex items-center gap-2.5">
				<span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">{icon}</span>
				<h3 className="font-semibold">{title}</h3>
			</div>
			{children}
		</div>
	);
}

function Link({ label }: { label: string }) {
	return (
		<div className="flex items-center justify-center md:flex-col" aria-hidden>
			<span className="h-6 w-px bg-primary/40 md:hidden" />
			<span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-mono text-xs font-semibold text-primary-foreground">
				<ArrowLeftRightIcon className="size-3.5 rotate-90 md:rotate-0" />
				{label}
			</span>
			<span className="h-6 w-px bg-primary/40 md:hidden" />
		</div>
	);
}
