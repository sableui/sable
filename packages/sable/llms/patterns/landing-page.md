# LandingPage

Landing page for a developer product, built on one visual idea: a headline that takes a position over the product's own run trace at reading size, then a statement beside real code, a dark band with retries drawn to scale, a flat list of runs, a ruled index of one-line abilities, and a close that repeats the hero's two actions. A worked example of a direction, to learn the argument from rather than to copy.

**Intent:** Read this before building the marketing route of a developer product, library or tool. It shows how a page finds its idea in the product and lets each section answer the question the last one raised. Your product changes the headline, the device, the art and the order of the argument; if the page still works with your name in place of Holdfast, the direction is missing. For a brand-led page made of one document on colour, see BrandLandingPage. Not for product UI: display type stays out of the app.

## Notes

- What leads, and why: the headline states the outcome ("Your server died. The job finished.") and the art under it proves it. Both fit in the first viewport at 1440 x 900.
- The device is a bar, an amber gap and a bar: work, outage, work. It is the wordmark, the hero, the retry band and every row in the runs list. `Track` is a small app-owned part, drawn from theme tokens. Yours should come from what your product does.
- The art is one moment of the product, enlarged, with words you can read. It is not a screenshot of a whole dashboard, and it is not in a browser frame. Amber is the only strong colour on the page, and it always means the outage.
- The argument, in order: does it work, what do I write, what happens when something fails, can I see it, what else does it do, how do I start. No two neighbouring sections share a layout, and the dark band is the second high point.
- The code section uses one sentence that starts in ink and carries on in muted ink, in place of a heading and a paragraph.
- Text is left-aligned throughout. Sections are divided by one steady gap (`gap-24 sm:gap-36` on main), with no rules between them, no overlines, no icon tiles and no feature cards.
- The hero h1 is `text-display-3xl` from lg, 2xl from sm and lg on phones. Its weight and tracking belong in the preset: many strong pages set display type at 400 to 600.
- The retry columns are sized in `fr` by the wait each one stands for, and turn into a vertical scale on phones. If a graphic claims to be to scale, make it so.
- The same two actions open and close the page. On phones the nav links move into a Menu; they do not disappear.
- Holdfast, its API and its free tier are sample content. The page has no customer logos and no testimonial, because there are none: show the product working until you have real proof.

## Accessibility

- The hero headline is the page h1 and every section is labelled by its h2.
- The run trace and the runs list are pictures of the product: they are `inert`, and the caption or text beside each one says what it shows.
- The retry timeline is a real ordered list, with each attempt numbered for screen readers.
- Status dots sit beside a word, so colour is never the only signal.
- Reveal renders its content at once when reduced motion is on.
- Actions are real links with visible text; footer links keep a 36px minimum row height.

## Source

```tsx
import { Button, Code, CodeBlock, Icon, Menu, MenuContent, MenuItem, MenuTrigger, Region, Reveal, Row, Stack, StatusDot, type StatusDotProps } from "@sableui/react"

// The direction, in short. Holdfast is a sample product: background jobs that
// survive the server they run on. The page's one idea is the moment of the
// crash, drawn from the product's own run trace.
// The device: a bar for work, an amber gap for the outage, a bar for the rest.
// It is the mark, the hero, the retry band and every row of the runs list.

type Part = { from: number; to: number; kind?: "ran" | "gap" }

const navLinks = [
	{ label: "Docs", href: "/docs" },
	{ label: "Examples", href: "/examples" },
	{ label: "Pricing", href: "/pricing" },
	{ label: "Changelog", href: "/changelog" },
]

const OUTAGE = { from: 38, to: 56 }
const trace: { step: string; parts: Part[]; result: string }[] = [
	{ step: "charge-card", parts: [{ from: 0, to: 15 }], result: "$186.00" },
	{ step: "reserve-stock", parts: [{ from: 15, to: 27 }], result: "3 items" },
	{ step: "print-label", parts: [{ from: 27, to: OUTAGE.from }, { from: OUTAGE.to, to: 72 }], result: "attempt 2" },
	{ step: "email-receipt", parts: [{ from: 72, to: 79 }], result: "sent" },
	{ step: "tell-warehouse", parts: [{ from: 79, to: 90 }], result: "bay 4" },
]
const ticks = [
	{ at: 0, label: "0.0 s" },
	{ at: OUTAGE.from, label: "1.4 s" },
	{ at: OUTAGE.to, label: "42.6 s" },
	{ at: 90, label: "44.0 s" },
]

const jobCode = `import { job } from "holdfast"

export const orderPaid = job("order.paid", async ({ event, step }) => {
  await step.run("charge-card", () => charge(event.order))
  await step.run("reserve-stock", () => reserve(event.order.items))

  const label = await step.run("print-label", () =>
    courier.label(event.order.address),
  )

  await step.run("email-receipt", () => sendReceipt(event.order, label))
  await step.run("tell-warehouse", () => warehouse.notify(label))
})`

// Drawn to scale: each column is as wide as the wait it stands for.
const attempts = [
	{ at: "0 s", result: "502", wait: 10 },
	{ at: "10 s", result: "502", wait: 20 },
	{ at: "30 s", result: "Timed out", wait: 40 },
	{ at: "1 m 10 s", result: "502", wait: 80 },
	{ at: "2 m 30 s", result: "Label printed", wait: 0 },
]

const runs: { job: string; id: string; tone: StatusDotProps["tone"]; status: string; took: string; live?: boolean; parts: Part[] }[] = [
	{ job: "order.paid", id: "run_8f21c", tone: "success", status: "Finished", took: "44.0 s", parts: [{ from: 0, to: 38 }, { from: 38, to: 56, kind: "gap" }, { from: 56, to: 90 }] },
	{ job: "catalog.import", id: "run_8f1fe", tone: "info", status: "Running, row 18,204", took: "6 m 12 s", live: true, parts: [{ from: 4, to: 71 }] },
	{ job: "trial.ending", id: "run_8f0b7", tone: "neutral", status: "Asleep until Friday", took: "9 d", parts: [{ from: 0, to: 3 }] },
	{ job: "invoice.send", id: "run_8ee90", tone: "success", status: "Finished", took: "0.8 s", parts: [{ from: 12, to: 19 }] },
	{ job: "report.weekly", id: "run_8ed42", tone: "destructive", status: "Failed after 8 attempts", took: "1 h 4 m", parts: [{ from: 0, to: 4 }, { from: 4, to: 9, kind: "gap" }, { from: 9, to: 12 }, { from: 12, to: 28, kind: "gap" }, { from: 28, to: 31 }, { from: 31, to: 82, kind: "gap" }, { from: 82, to: 85 }] },
	{ job: "avatar.resize", id: "run_8ed3f", tone: "success", status: "Finished", took: "2.1 s", parts: [{ from: 30, to: 46 }] },
]

const abilities = [
	{ title: "Wait a year", body: "A sleeping run holds no worker, so it costs nothing until it wakes.", code: `step.sleep("1y")` },
	{ title: "Wait for a person", body: "Pause until someone approves, then carry on with their answer.", code: `step.waitFor("approval")` },
	{ title: "Take turns", body: "One run per customer at a time. The rest queue in order.", code: `concurrency: "event.customer"` },
	{ title: "Ignore the duplicate", body: "The same webhook delivered twice starts one run.", code: `once: "event.id"` },
	{ title: "Keep a schedule", body: "A cron run missed during an outage starts when you are back.", code: `cron: "0 7 * * 1"` },
]

const footerGroups = [
	{
		title: "Product",
		links: [
			{ label: "How it works", href: "/how-it-works" },
			{ label: "Pricing", href: "/pricing" },
			{ label: "Changelog", href: "/changelog" },
			{ label: "Status", href: "/status" },
		],
	},
	{
		title: "Developers",
		links: [
			{ label: "Documentation", href: "/docs" },
			{ label: "Examples", href: "/examples" },
			{ label: "Self-hosting", href: "/docs/self-hosting" },
			{ label: "GitHub", href: "/github" },
		],
	},
	{
		title: "Company",
		links: [
			{ label: "About", href: "/about" },
			{ label: "Security", href: "/security" },
			{ label: "Contact", href: "/contact" },
		],
	},
]

export function LandingPage() {
	return (
		<div className="min-h-dvh bg-background text-foreground">
			<header>
				<Region as="nav" aria-label="Main" max="wide" className="flex h-16 items-center justify-between gap-6">
					<a href="/" aria-label="Holdfast home" className="rounded-sm">
						<Wordmark />
					</a>
					<div className="max-md:hidden">
						<Row gap={1}>
							{navLinks.map((link) => (
								<Button key={link.label} variant="ghost" size="sm" render={<a href={link.href} />}>
									{link.label}
								</Button>
							))}
						</Row>
					</div>
					<Row gap={1}>
						<Button size="sm" render={<a href="/signup" />}>
							Start free
						</Button>
						<div className="md:hidden">
							<Menu>
								<MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Open menu" />}>
									<Icon name="bars" />
								</MenuTrigger>
								<MenuContent align="end">
									{navLinks.map((link) => (
										<MenuItem key={link.label} render={<a href={link.href} />}>
											{link.label}
										</MenuItem>
									))}
								</MenuContent>
							</Menu>
						</div>
					</Row>
				</Region>
			</header>

			<main className="flex flex-col gap-24 pb-24 sm:gap-36 sm:pb-36">
				<Region as="section" max="wide" className="pt-12 sm:pt-20">
					<div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between xl:gap-12">
						<h1 className="shrink-0 text-display-lg sm:text-display-2xl lg:text-display-3xl">
							<span className="block">Your server died.</span>
							<span className="block">The job finished.</span>
						</h1>
						<Stack gap={3} className="max-w-md xl:pb-2">
							<p className="text-body-lg text-muted-foreground">
								Holdfast saves each step of a background job. After a crash, the run carries on from
								the step it was on.
							</p>
							<Actions />
						</Stack>
					</div>
					<figure className="mt-12 sm:mt-16">
						{/* A picture of the product, not live UI: inert keeps it out of
						    the tab order and the accessibility tree. The caption says it. */}
						<div inert>
							<RunTrace />
						</div>
						<figcaption className="mt-4 max-w-(--measure-prose) text-body-sm text-muted-foreground">
							A deploy took the server away for 41 seconds, halfway through printing a label. The
							card was charged once.
						</figcaption>
					</figure>
				</Region>

				<Region as="section" aria-labelledby="landing-code" max="wide">
					<div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
						<Stack gap={4}>
							{/* One sentence that starts in ink and carries on in grey: a heading and its paragraph in one. */}
							<h2 id="landing-code" className="text-heading-2 text-pretty">
								It is still just a function.{" "}
								<span className="text-muted-foreground">
									Wrap the parts that touch the world in a step. Each one is saved when it returns, and
									never runs again.
								</span>
							</h2>
							<CodeBlock prompt="$" code="pnpm add holdfast" />
						</Stack>
						<CodeBlock filename="jobs/order-paid.ts" code={jobCode} className="min-w-0" />
					</div>
				</Region>

				<section aria-labelledby="landing-retries" className="dark bg-card py-20 text-foreground sm:py-32">
					<Region max="wide">
						<h2 id="landing-retries" className="max-w-3xl text-balance text-heading-1 sm:text-display-lg">
							The courier was down. Nobody was paged.
						</h2>
						<p className="mt-4 max-w-(--measure-prose) text-body-lg text-muted-foreground">
							A failed step tries again and waits twice as long each time. These are the real gaps,
							to scale.
						</p>
						<Reveal className="mt-14 sm:mt-24">
							<ol
								className="grid md:grid-cols-(--attempts)"
								style={{
									["--attempts" as string]: attempts
										.map((a) => (a.wait > 0 ? `minmax(4rem, ${a.wait}fr)` : "max-content"))
										.join(" "),
								}}
							>
								{attempts.map((attempt, index) => {
									const last = attempt.wait === 0
									return (
										<li
											key={attempt.at}
											className="flex gap-4 max-md:h-[calc(var(--wait)*--spacing(1.5))] md:block"
											style={{ ["--wait" as string]: Math.max(attempt.wait, 10) }}
										>
											<span aria-hidden className="flex items-center gap-1 max-md:w-6 max-md:flex-col">
												<span
													className={`shrink-0 rounded-xs max-md:h-2 max-md:w-6 md:h-6 md:w-2 ${last ? "bg-success-mark" : "bg-foreground"}`}
												/>
												{last ? null : (
													<span className="flex-1 rounded-xs bg-tone-warning-mark max-md:w-2 md:me-1 md:h-2" />
												)}
											</span>
											<div className="max-md:-mt-3 md:mt-6">
												<p className="text-num-xl whitespace-nowrap">{attempt.at}</p>
												<p className="mt-1 text-body-sm text-muted-foreground">
													<span className="sr-only">Attempt {index + 1}: </span>
													{attempt.result}
												</p>
											</div>
										</li>
									)
								})}
							</ol>
						</Reveal>
					</Region>
				</section>

				<Region as="section" aria-labelledby="landing-runs" max="wide">
					<h2 id="landing-runs" className="max-w-2xl text-balance text-heading-1">
						Every run, and exactly where it stopped
					</h2>
					<Reveal className="mt-10">
						<div inert className="border-t border-border">
							{runs.map((run) => (
								<div
									key={run.id}
									className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 border-b border-border py-3 md:grid-cols-[13rem_minmax(0,1fr)_14rem_5rem]"
								>
									<span className="min-w-0">
										<span className="block truncate text-title-sm">{run.job}</span>
										<span className="block text-mono-caption text-muted-foreground">{run.id}</span>
									</span>
									<span className="max-md:order-last max-md:col-span-2 max-md:mt-3">
										<Track parts={run.parts} />
									</span>
									<span className="flex items-center gap-2 text-body-sm max-md:hidden">
										<StatusDot tone={run.tone} pulse={run.live} />
										{run.status}
									</span>
									<span className="text-end text-num-sm text-muted-foreground">{run.took}</span>
								</div>
							))}
						</div>
					</Reveal>
					<p className="mt-6 max-w-(--measure-prose) text-body-md text-muted-foreground">
						Open one to see what each step received and returned. Fix the code, then replay the run from
						the step that failed.
					</p>
				</Region>

				<Region as="section" aria-labelledby="landing-abilities" max="wide">
					<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
						<h2 id="landing-abilities" className="text-balance text-heading-1">
							The rest is one line each
						</h2>
						<dl>
							{abilities.map((ability) => (
								<div
									key={ability.title}
									className="grid gap-x-8 gap-y-2 border-t border-border py-6 md:grid-cols-[minmax(0,1fr)_auto]"
								>
									<dt className="text-title-lg">{ability.title}</dt>
									<dd className="text-body-md text-muted-foreground md:col-start-1">{ability.body}</dd>
									<dd className="md:col-start-2 md:row-span-2 md:row-start-1">
										<Code>{ability.code}</Code>
									</dd>
								</div>
							))}
						</dl>
					</div>
				</Region>

				<Region as="section" aria-labelledby="landing-close" max="wide">
					<div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
						<h2 id="landing-close" className="max-w-3xl text-balance text-display-lg sm:text-display-xl">
							Pull the plug on it. See what happens.
						</h2>
						<Stack gap={2} className="shrink-0">
							<Actions />
							<p className="text-body-sm text-muted-foreground">10,000 runs a month, free. No card needed.</p>
						</Stack>
					</div>
				</Region>
			</main>

			<footer className="border-t border-border">
				<Region max="wide" className="py-12">
					<div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
						<a href="/" aria-label="Holdfast home" className="h-fit w-fit rounded-sm">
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
					<Row justify="between" gap={2} wrap className="mt-12 text-caption text-muted-foreground">
						<p>© 2026 Holdfast Labs</p>
						<Row gap={3}>
							<a href="/privacy" className="motion-interactive hover:text-foreground">
								Privacy
							</a>
							<a href="/terms" className="motion-interactive hover:text-foreground">
								Terms
							</a>
						</Row>
					</Row>
				</Region>
			</footer>
		</div>
	)
}

/** One run, large enough to read. The amber band crosses every step, because the outage did. */
function RunTrace() {
	return (
		<div className="dark">
			<div className="rounded-xl border border-border bg-card p-5 text-foreground sm:p-8">
				<Row justify="between" align="baseline" gap={2}>
					<span className="text-title-lg">order.paid</span>
					<span className="flex items-center gap-2 text-body-sm">
						<StatusDot tone="success" />
						Finished
					</span>
				</Row>
				<div className="mt-6 flex sm:mt-8">
					<div className="w-28 shrink-0 pt-10 sm:w-52">
						{trace.map((row) => (
							<p key={row.step} className="flex h-12 items-center text-mono-caption sm:h-14 sm:text-mono-md">
								{row.step}
							</p>
						))}
					</div>
					<div className="relative min-w-0 flex-1 pt-10">
						{trace.map((row) => (
							<div key={row.step} className="relative flex h-12 items-center border-t border-border sm:h-14">
								<div className="relative w-full">
									<Track thick parts={row.parts} />
									<span
										className="absolute inset-y-0 flex items-center ps-3 text-num-sm whitespace-nowrap text-muted-foreground max-md:hidden"
										style={{ insetInlineStart: `${row.parts.at(-1)?.to}%` }}
									>
										{row.result}
									</span>
								</div>
							</div>
						))}
						<div
							className="absolute top-0 bottom-8 bg-tone-warning"
							style={{ insetInlineStart: `${OUTAGE.from}%`, width: `${OUTAGE.to - OUTAGE.from}%` }}
						>
							<span className="absolute inset-x-0 top-3 text-center text-label-md text-tone-warning-foreground max-lg:hidden">Server gone</span>
						</div>
						<div className="relative h-8 border-t border-border">
							{ticks.map((tick) => (
								<span
									key={tick.at}
									className="absolute bottom-0 ps-2 text-num-sm whitespace-nowrap text-muted-foreground first:ps-0 max-sm:even:hidden"
									style={{ insetInlineStart: `${tick.at}%` }}
								>
									{tick.label}
								</span>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}

/** The device: when each piece of work ran, on one shared scale of 0 to 100. */
function Track({ parts, thick = false }: { parts: Part[]; thick?: boolean }) {
	return (
		<span aria-hidden className={thick ? "relative block h-4" : "relative block h-2"}>
			{parts.map((part) => (
				<span
					key={part.from}
					className={`absolute inset-y-0 rounded-xs ${part.kind === "gap" ? "bg-tone-warning-mark" : "bg-foreground"}`}
					style={{ insetInlineStart: `${part.from}%`, width: `${part.to - part.from}%` }}
				/>
			))}
		</span>
	)
}

/** The page asks for one thing, in the same words, at the top and at the end. */
function Actions() {
	return (
		<Row gap={2} wrap>
			<Button size="cta" render={<a href="/signup" />}>
				Start free
			</Button>
			<Button size="cta" variant="outline" render={<a href="/docs" />}>
				Read the docs
			</Button>
		</Row>
	)
}

function Wordmark() {
	return (
		<span className="flex items-center gap-2.5 text-title-lg">
			<span className="w-6">
				<Track thick parts={[{ from: 0, to: 34 }, { from: 42, to: 58, kind: "gap" }, { from: 66, to: 100 }]} />
			</span>
			Holdfast
		</span>
	)
}
```
