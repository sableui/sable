import { Button, cn, Icon } from "@sableui/react"
import type { ReactNode } from "react"

/**
 * How every foundation page shows a value: the thing itself, then its name, the
 * class or token that makes it, and one line on when to use it. The text sits
 * on the specimen's own edge, so a row of them reads as columns.
 */
export function Specimen({
	name,
	token,
	note,
	className,
	children,
}: {
	name?: ReactNode
	/** The class or variable, set in mono because it is typed as is. */
	token?: string
	note?: ReactNode
	className?: string
	children: ReactNode
}) {
	return (
		<figure className={cn("grid min-w-0 content-start gap-2", className)}>
			{children}
			<figcaption className="grid min-w-0 justify-items-start">
				{name ? <span className="text-title-sm">{name}</span> : null}
				{token ? <code className="max-w-full text-mono-caption wrap-break-word text-muted-foreground">{token}</code> : null}
				{note ? <span className="text-body-sm text-muted-foreground">{note}</span> : null}
			</figcaption>
		</figure>
	)
}

/**
 * A small button and the 44px it answers to. The button really carries
 * hit-target, a centered 44px ::after; the dashed ring only marks where that
 * invisible target ends.
 */
export function TouchTarget() {
	return (
		<div className="grid size-11 shrink-0 place-items-center rounded-full border border-dashed border-ring">
			<Button variant="secondary" size="icon-sm" aria-label="Settings" className="hit-target">
				<Icon name="gear" />
			</Button>
		</div>
	)
}
