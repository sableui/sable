import { CodeBlock } from "@sableui/react"
import { PageHeader } from "../components/docs-ui"
import { Markdown } from "../components/Markdown"
import BRIEF_TEMPLATE from "../generated/guides/brief-template.md?raw"
import COLOR_MODE from "../generated/guides/color-mode.md?raw"
import CONVERTING from "../generated/guides/converting-an-app.md?raw"
import SHADCN from "../generated/guides/migrating-from-shadcn.md?raw"
import DETAILS from "../generated/guides/deciding-the-details.md?raw"
import NEXTJS from "../generated/guides/nextjs.md?raw"
import TROUBLESHOOTING from "../generated/guides/troubleshooting.md?raw"
import CREATIVE_BRIEF from "../generated/guides/writing-a-creative-brief.md?raw"

/**
 * The consumer guides. Each page renders one task guide from
 * packages/sable/llms/tasks (copied by scripts/sync-guides.mjs), and that file
 * is also the page's markdown twin (src/markdown-twins.json). The page and what
 * an agent reads are the same text; edit the guide, not this file.
 */

const TEMPLATE_INTRO = `## The template

Your agent fills it in after you pick a direction. To write it yourself, copy it into \`design/brief.md\`, or print the same file from your project. The first half is yours; your agent fills in the second.

\`\`\`bash
pnpm exec sable brief --template
\`\`\``

/** The guide, then the blank brief itself: the file `sable brief --template` prints. */
export function CreativeBriefPage() {
	return <>
		<PageHeader title="Creative brief" lede="The record of how your product should look, and why. Pick one of three directions and your agent writes it from your choice, or write it yourself first. Twelve questions, three of them required." />
		<p className="text-body-md text-muted-foreground max-w-(--measure-prose)">Know what you want to say? Go straight to <a className="text-foreground underline underline-offset-2" href="#the-template">the template</a>.</p>
		<Markdown source={CREATIVE_BRIEF} skipTitle base="/llms/tasks/writing-a-creative-brief.md" />
		{/* Through the same renderer, so its heading matches the guide's above. */}
		<div className="mt-12 grid gap-4">
			<Markdown source={TEMPLATE_INTRO} />
			<CodeBlock wrap highlight={false} filename="design/brief.md" copyLabel="Copy the brief template" code={BRIEF_TEMPLATE.trimEnd()} />
		</div>
	</>
}

export function DecidingTheDetailsPage() {
	return <>
		<PageHeader title="Deciding the details" lede="The judgments an experienced product designer makes without being asked, each with its reason and the case where the opposite is right. Agents read it before the first screen." />
		<Markdown source={DETAILS} skipTitle base="/llms/tasks/deciding-the-details.md" />
	</>
}

export function NextjsPage() {
	return <>
		<PageHeader title="Next.js" lede="Set up Sable in the Next.js App Router: what sable init does, the providers file and layout it prints, and colour mode before first paint." />
		<Markdown source={NEXTJS} skipTitle base="/llms/tasks/nextjs.md" />
	</>
}

export function ColorModePage() {
	return <>
		<PageHeader title="Colour mode and themes" lede="Light, dark and system, a dark default, and the stylesheet every alternate theme needs." />
		<Markdown source={COLOR_MODE} skipTitle base="/llms/tasks/color-mode.md" />
	</>
}

export function TroubleshootingPage() {
	return <>
		<PageHeader title="Troubleshooting" lede="Unstyled, iconless, blank or wrong-theme pages: each symptom, its cause, and the fix sable doctor names." />
		<Markdown source={TROUBLESHOOTING} skipTitle base="/llms/tasks/troubleshooting.md" />
	</>
}

export function ConvertingAnAppPage() {
	return <>
		<PageHeader title="Migrate an app" lede="Move an existing React app onto Sable in the order that avoids rework." />
		<Markdown source={CONVERTING} skipTitle base="/llms/tasks/converting-an-app.md" />
	</>
}

export function MigratingFromShadcnPage() {
	return <>
		<PageHeader title="Migrate from shadcn/ui" lede="Replace a shadcn/ui and Radix components folder with Sable: render instead of asChild, values, events, tokens, icons, and every component mapped." />
		<Markdown source={SHADCN} skipTitle base="/llms/tasks/migrating-from-shadcn.md" />
	</>
}
