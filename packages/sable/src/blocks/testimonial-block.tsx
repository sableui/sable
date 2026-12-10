import { Avatar } from "../components/avatar"
import { Card, CardContent } from "../components/card"
import { Separator } from "../components/separator"
import { cn } from "../lib/cn"
import { Region, Stack } from "../layout"

// ---block-code---
const story = {
	quote: "We used to chase approvals across four tools. Now every request has an owner, a deadline, and a record, and our auditors stopped asking for screenshots.",
	name: "Maya Okafor",
	initials: "MO",
	role: "Head of operations, Fielddesk",
}

const outcomes = [
	{ value: "3.2×", label: "faster approvals in the first quarter" },
	{ value: "68%", label: "fewer follow-ups on handoffs" },
	{ value: "1 day", label: "to prepare a quarterly audit" },
]

export interface TestimonialBlockProps {
	className?: string
}

export function TestimonialBlock({ className }: TestimonialBlockProps) {
	return (
		<Region as="section" aria-label="Customer story" max="wide" className={cn("w-full py-16", className)}>
			<Card render={<figure />}>
				<div className="grid lg:grid-cols-[1.5fr_1fr]">
					<CardContent className="flex min-w-0 flex-col justify-between gap-10 sm:p-10">
						<Stack gap={3}>
							<p className="text-overline text-muted-foreground">Customer story</p>
							<blockquote className="sable-quote text-balance wrap-anywhere text-heading-3 sm:text-heading-2">{story.quote}</blockquote>
						</Stack>
						<figcaption className="flex items-center gap-3">
							<Avatar variant="art" size="lg" fallback={story.initials} alt={story.name} />
							<div className="min-w-0 wrap-anywhere">
								<p className="text-title-sm">{story.name}</p>
								<p className="text-body-sm text-muted-foreground">{story.role}</p>
							</div>
						</figcaption>
					</CardContent>
					<div className="min-w-0 border-border max-lg:border-t lg:border-s">
						<CardContent className="flex h-full flex-col justify-center gap-6 sm:p-10">
							{outcomes.map((outcome, index) => (
								<Stack key={outcome.label} gap={3}>
									{index > 0 && <Separator />}
									<div>
										<p className="wrap-anywhere text-heading-1 sm:text-display-lg">{outcome.value}</p>
										<p className="mt-1 text-body-sm text-muted-foreground">{outcome.label}</p>
									</div>
								</Stack>
							))}
						</CardContent>
					</div>
				</div>
			</Card>
		</Region>
	)
}
