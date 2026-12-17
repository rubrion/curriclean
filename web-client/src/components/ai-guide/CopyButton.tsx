"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Copies `text`; the label turns to `copiedLabel` for a moment. */
export function CopyButton({
	text,
	label,
	copiedLabel,
	className,
}: {
	text: string;
	label: string;
	copiedLabel: string;
	className?: string;
}) {
	const [done, setDone] = useState(false);
	return (
		<Button
			type="button"
			variant="ghost"
			size="xs"
			className={cn("shrink-0 gap-1 text-muted-foreground", className)}
			aria-live="polite"
			onClick={() =>
				void navigator.clipboard?.writeText(text).then(() => {
					setDone(true);
					setTimeout(() => setDone(false), 1600);
				})
			}
		>
			{done ? <CheckIcon className="text-success" /> : <CopyIcon />}
			{done ? copiedLabel : label}
		</Button>
	);
}

/** A whole card that copies its prompt on click. */
export function PromptCard({ prompt, label, copiedLabel }: { prompt: string; label: string; copiedLabel: string }) {
	const [done, setDone] = useState(false);
	return (
		<button
			type="button"
			onClick={() =>
				void navigator.clipboard?.writeText(prompt).then(() => {
					setDone(true);
					setTimeout(() => setDone(false), 1600);
				})
			}
			className="group flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent/40"
		>
			<span className="leading-relaxed">“{prompt}”</span>
			<span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground" aria-live="polite">
				{done ? <CheckIcon className="size-3.5 text-success" /> : <CopyIcon className="size-3.5" />}
				{done ? copiedLabel : label}
			</span>
		</button>
	);
}
