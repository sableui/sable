# BrandLandingPage

Brand-led landing page: a four-word headline over one document lifted off a field of generated color, a statement in two inks, an uneven pair of product moments captioned in the open, a dark band where decisions are set as large sentences, three plain steps, and a close. A worked example of a direction, to learn from rather than to copy.

**Intent:** Read this for a product marketing route sold on trust and tone rather than on code. It is warmer than LandingPage: centered hero, color, people and their words. Your brand changes the headline, the device and the material (photography or illustration can take the color's place). For a developer product whose UI or code is the argument, start from LandingPage.

## Notes

- What leads, and why: "Know who said yes" is the whole promise, and the document under it is that promise kept. The hero is centered; everything after it is left-aligned.
- The device is a decision written as a sentence, the person in ink and the rest in muted ink: "Maya Okafor said yes, Tuesday, 14:08." It appears small in the record and very large in the dark band, where the type is the art.
- The material is one `GradientArt` field, used once. It follows the preset's art direction, so it changes with the theme. The document sits in front of it at reading size and runs off the frame.
- The statement under the hero replaces an overline, a heading and a paragraph.
- Product moments are real components on a muted ground, in a 7 to 5 split, with the title and two lines under each one. Subgrid keeps the two captions level.
- The dark band is a `dark` wrapper, which re-scopes every semantic token to the theme's own dark values. Use one such band, not alternating stripes.
- The band tells a different story from the hero's record (a yes that was taken back), so no section repeats another.
- Names, amounts and decisions are fictional product content. The page has no testimonial and no outcome statistics; add them when they are real.

## Accessibility

- The brand nav is a labeled nav landmark with real links; below lg the same links are in a Menu.
- The hero document is aria-hidden and inert, and the two product moments are inert with visible captions, so no sample control takes focus.
- The decisions in the dark band are a real ordered list with full contrast in both modes.
- TextReveal keeps the headline as one accessible label and honors the reduced-motion policy; Reveal shows its content at once when motion is off.
- Status dots are paired with text, so color is never the only signal.

## Source

```tsx
import { Avatar, Button, Card, CardContent, GradientArt, Icon, Menu, MenuContent, MenuItem, MenuTrigger, Region, Reveal, Row, Stack, StatusDot, TextReveal } from "@sableui/react"

// The direction, in short. Cove is a sample product: approvals for work where
// it matters who agreed. The page's one idea is the record itself, a document
// lifted off a single piece of colour.
// The device: a decision written as a sentence, the person in ink and the rest
// in grey, their reason in their own words. "Maya Okafor said yes at 14:08."

type Decision = {
	who: string
	initials: string
	said: string
	at: string
	why: string
}

const decisions: Decision[] = [
	{ who: "Tom Weir", initials: "TW", said: "said no", at: "Monday, 09:12", why: "Clause 4 still has the old delivery date." },
	{ who: "Priya Raman", initials: "PR", said: "changed the terms", at: "Monday, 16:40", why: "Delivery moved to 3 March. Fielddesk agreed by phone." },
	{ who: "Tom Weir", initials: "TW", said: "said yes", at: "Tuesday, 10:05", why: "Clause 4 is right now." },
	{ who: "Maya Okafor", initials: "MO", said: "said yes", at: "Tuesday, 14:08", why: "Within the quarter's budget. Release it." },
]

// A second record, for the band: the answer that changed twice is the one a
// thread would have lost.
const reversal: Decision[] = [
	{ who: "Ama Kusi", initials: "AK", said: "said no", at: "4 February", why: "Alder Works has no insurance on file." },
	{ who: "Lena Moreau", initials: "LM", said: "asked again", at: "5 February", why: "Certificate attached, valid for a year." },
	{ who: "Ama Kusi", initials: "AK", said: "said yes", at: "5 February", why: "On the strength of the certificate." },
	{ who: "Idris Bello", initials: "IB", said: "took it back", at: "19 February", why: "The insurer never issued it. Payments stopped the same day." },
]

const waiting = [
	{ who: "Lena Moreau", initials: "LM", what: "New supplier, Alder Works", since: "Asked 20 minutes ago", tone: "neutral" as const },
	{ who: "Jonas Reiter", initials: "JR", what: "Access to payroll", since: "Asked yesterday, nudged this morning", tone: "warning" as const },
	{ who: "Ama Kusi", initials: "AK", what: "Refund over $5,000", since: "Away, passed to Tom Weir", tone: "info" as const },
]

const navItems = [
	{ label: "Why Cove", href: "#why" },
	{ label: "How it works", href: "#how-it-works" },
	{ label: "Security", href: "/security" },
	{ label: "Pricing", href: "/pricing" },
]

const steps = [
	{
		title: "Connect your people",
		body: "Import people and roles from your directory. Titles become approvers.",
	},
	{
		title: "Draw the routes",
		body: "Say who decides what, up to which amount, and who covers when they are away.",
	},
	{
		title: "Seal the record",
		body: "A closed record cannot be edited. Your auditor gets a link, not a folder of screenshots.",
	},
]

const footerGroups = [
	{
		title: "Platform",
		links: [
			{ label: "Overview", href: "#why" },
			{ label: "Signals", href: "/signals" },
			{ label: "Approvals", href: "/approvals" },
			{ label: "Records", href: "/records" },
		],
	},
	{
		title: "Company",
		links: [
			{ label: "About", href: "/about" },
			{ label: "Security", href: "/security" },
			{ label: "Careers", href: "/careers" },
		],
	},
	{
		title: "Resources",
		links: [
			{ label: "Guides", href: "/guides" },
			{ label: "Status", href: "/status" },
			{ label: "Changelog", href: "/changelog" },
			{ label: "Docs", href: "/docs" },
		],
	},
]

const legalLinks = [
	{ label: "Privacy", href: "/privacy" },
	{ label: "Terms", href: "/terms" },
	{ label: "Contact", href: "/contact" },
]

export function BrandLandingPage() {
	return (
		<div className="min-h-dvh overflow-x-clip bg-background text-foreground">
			<header className="relative z-10 pt-4">
				<Region max="wide">
					<nav
						aria-label="Main"
						className="flex min-h-15 items-center justify-between gap-3 rounded-full border border-border bg-card px-3 py-2"
					>
						<a href="/" aria-label="Cove home" className="rounded-full motion-interactive motion-press">
							<Wordmark />
						</a>
						<div className="max-lg:hidden">
							<Row gap={1}>
								{navItems.map((item) => (
									<Button key={item.label} variant="ghost" size="sm" render={<a href={item.href} />}>
										{item.label}
									</Button>
								))}
							</Row>
						</div>
						<Row gap={1}>
							<div className="max-sm:hidden">
								<Button variant="ghost" size="sm" render={<a href="/login" />}>
									Sign in
								</Button>
							</div>
							<Button size="sm" render={<a href="/demo" />}>
								Book a walkthrough
							</Button>
							<div className="lg:hidden">
								<Menu>
									<MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Open menu" />}>
										<Icon name="bars" />
									</MenuTrigger>
									<MenuContent align="end">
										{navItems.map((item) => (
											<MenuItem key={item.label} render={<a href={item.href} />}>
												{item.label}
											</MenuItem>
										))}
										<MenuItem render={<a href="/login" />}>Sign in</MenuItem>
									</MenuContent>
								</Menu>
							</div>
						</Row>
					</nav>
				</Region>
			</header>

			<main className="flex flex-col gap-24 pb-24 sm:gap-36 sm:pb-36">
				<Region as="section" max="wide" className="pt-16 sm:pt-24">
					<Stack gap={4} align="center" className="text-center">
						<TextReveal
							as="h1"
							text="Know who said yes"
							className="text-balance text-display-lg sm:text-display-2xl lg:text-display-3xl"
							once
						/>
						<p className="max-w-xl text-body-lg text-muted-foreground">
							Cove takes each approval to the right person and keeps their answer, their reason and
							the time in one record.
						</p>
						<Actions center />
					</Stack>
					{/* One document on one field of colour, cut off by the frame. It is a
					    picture of the product, so it stays out of the tab order and the
					    accessibility tree; the copy around it carries its meaning. */}
					<div aria-hidden inert className="mt-14 sm:mt-20">
						<GradientArt seed="cove-harbour" className="flex h-112 justify-center rounded-xl px-4 pt-10 sm:h-144 sm:pt-16">
							<div className="w-full max-w-2xl rounded-lg rounded-b-none bg-popover p-6 text-popover-foreground shadow-lg sm:p-10">
								<p className="text-body-sm text-muted-foreground">Payment to Fielddesk</p>
								<p className="mt-1 text-num-2xl">$240,000.00</p>
								<ol className="mt-8 flex flex-col gap-6 border-t border-border pt-8">
									{decisions.map((decision) => (
										<li key={decision.at} className="flex gap-4">
											<Avatar variant="art" size="sm" fallback={decision.initials} alt="" />
											<div className="min-w-0">
												<p className="text-title-lg">
													<DecisionLine decision={decision} />
												</p>
												<p className="mt-1 text-body-md">{decision.why}</p>
											</div>
										</li>
									))}
								</ol>
							</div>
						</GradientArt>
					</div>
				</Region>

				<Region as="section" id="why" aria-labelledby="brand-why" max="wide">
					{/* One thought: it starts in ink and carries on in grey. */}
					<h2 id="brand-why" className="max-w-5xl text-pretty text-heading-1 sm:text-display-lg">
						Most approvals are a thumbs-up in a thread.{" "}
						<span className="text-muted-foreground">
							Six months later someone asks who agreed, and nobody can find it.
						</span>
					</h2>
				</Region>

				<Region as="section" aria-label="What Cove does" max="wide">
					<div className="grid gap-x-6 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
						<figure className="flex flex-col lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-y-0">
							<div inert className="flex flex-1 items-center rounded-xl bg-muted p-4 sm:p-10">
								<Card className="w-full">
									<CardContent>
										<p className="text-title-lg">3 people have a decision to make</p>
										<ul className="mt-4 divide-y divide-border">
											{waiting.map((item) => (
												<li key={item.who} className="flex items-center gap-3 py-4 last:pb-0">
													<Avatar variant="art" size="md" fallback={item.initials} alt="" />
													<div className="min-w-0">
														<p className="text-title-sm">
															{item.who} <span className="text-muted-foreground">for {item.what}</span>
														</p>
														<p className="mt-1 flex items-center gap-2 text-body-sm text-muted-foreground">
															<StatusDot tone={item.tone} />
															{item.since}
														</p>
													</div>
												</li>
											))}
										</ul>
									</CardContent>
								</Card>
							</div>
							<figcaption className="mt-5 max-w-md">
								<h3 className="text-title-lg">Nothing waits quietly</h3>
								<p className="mt-1 text-body-md text-muted-foreground">
									Cove nudges once, then passes the request to whoever covers. You set how long is too
									long.
								</p>
							</figcaption>
						</figure>
						<figure className="flex flex-col lg:row-span-2 lg:grid lg:grid-rows-subgrid lg:gap-y-0">
							<div inert className="flex flex-1 items-center rounded-xl bg-muted p-4 sm:p-10">
								<Card className="w-full">
									<CardContent>
										<Stack gap={2}>
											<p className="text-body-sm text-muted-foreground">Jonas Reiter asks for</p>
											<p className="text-heading-4">Access to payroll until 31 March</p>
											<p className="text-body-md text-muted-foreground">
												Covering for Lena during her leave. Read only.
											</p>
											<Row gap={1} className="pt-3">
												<Button size="sm">Say yes</Button>
												<Button size="sm" variant="outline">
													Say no
												</Button>
											</Row>
										</Stack>
									</CardContent>
								</Card>
							</div>
							<figcaption className="mt-5 max-w-md">
								<h3 className="text-title-lg">Everything needed to answer</h3>
								<p className="mt-1 text-body-md text-muted-foreground">
									The request, the reason and the limits on one card, from an inbox or a phone.
								</p>
							</figcaption>
						</figure>
					</div>
				</Region>

				<section aria-labelledby="brand-no" className="dark bg-card py-20 text-foreground sm:py-32">
					<Region max="wide">
						<h2 id="brand-no" className="text-title-lg text-muted-foreground">
							The record keeps the no as well
						</h2>
						<Reveal className="mt-8 sm:mt-12">
							<ol className="flex flex-col">
								{reversal.map((decision) => (
									<li
										key={decision.said}
										className="grid gap-x-12 gap-y-2 border-t border-border py-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-baseline"
									>
										<p className="text-pretty text-heading-3 sm:text-heading-1">
											<DecisionLine decision={decision} />
										</p>
										<p className="text-body-md text-muted-foreground">{decision.why}</p>
									</li>
								))}
							</ol>
						</Reveal>
					</Region>
				</section>

				<Region as="section" id="how-it-works" aria-labelledby="brand-steps-title" max="wide">
					<h2 id="brand-steps-title" className="max-w-2xl text-balance text-heading-1">
						Live within a week, on the routes you already have
					</h2>
					<ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
						{steps.map((step) => (
							<li key={step.title}>
								<h3 className="text-title-lg">{step.title}</h3>
								<p className="mt-2 text-body-md text-muted-foreground">{step.body}</p>
							</li>
						))}
					</ol>
				</Region>

				<Region as="section" aria-labelledby="brand-cta-title" max="wide">
					<div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
						<Stack gap={2} className="max-w-2xl">
							<h2 id="brand-cta-title" className="text-balance text-display-lg sm:text-display-xl">
								Bring us your hardest approval
							</h2>
							<p className="text-body-lg text-muted-foreground">
								Thirty minutes, with your own routes and roles. No slides.
							</p>
						</Stack>
						<div className="shrink-0">
							<Actions />
						</div>
					</div>
				</Region>
			</main>

			<footer className="border-t border-border">
				<Region max="wide" className="py-12 sm:py-16">
					<div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
						<a href="/" aria-label="Cove home" className="h-fit w-fit rounded-full motion-interactive motion-press">
							<Wordmark />
						</a>
						<nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
							{footerGroups.map((group) => (
								<div key={group.title}>
									<h2 className="text-label-md text-muted-foreground">{group.title}</h2>
									<ul className="mt-2 flex flex-col">
										{group.links.map((link) => (
											<li key={link.label}>
												<a
													href={link.href}
													className="flex min-h-9 items-center text-body-sm motion-interactive hover:text-muted-foreground"
												>
													{link.label}
												</a>
											</li>
										))}
									</ul>
								</div>
							))}
						</nav>
					</div>
					<Row justify="between" align="center" gap={2} wrap className="mt-12 text-caption text-muted-foreground">
						<p>© 2026 Cove</p>
						<Row gap={3} wrap>
							{legalLinks.map((link) => (
								<a
									key={link.label}
									href={link.href}
									className="flex min-h-9 items-center motion-interactive hover:text-foreground"
								>
									{link.label}
								</a>
							))}
						</Row>
					</Row>
				</Region>
			</footer>
		</div>
	)
}

/** The device: who decided, then what and when, as one sentence. */
function DecisionLine({ decision }: { decision: Decision }) {
	return (
		<>
			{decision.who}{" "}
			<span className="text-muted-foreground">
				{decision.said}, {decision.at}.
			</span>
		</>
	)
}

/** The page asks for one thing, in the same words, at the top and at the end. */
function Actions({ center = false }: { center?: boolean }) {
	return (
		<Row gap={2} wrap justify={center ? "center" : "start"}>
			<Button size="cta" render={<a href="/demo" />}>
				Book a walkthrough
			</Button>
			<Button size="cta" variant="outline" render={<a href="/sample-record" />}>
				Read a sample record
			</Button>
		</Row>
	)
}

function Wordmark() {
	return (
		<span className="flex items-center gap-2 text-title-lg">
			<span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
				<Icon name="check" className="text-base" />
			</span>
			Cove
		</span>
	)
}
```
