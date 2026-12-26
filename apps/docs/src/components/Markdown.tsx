import {
	Code,
	CodeBlock,
	cn,
	componentLabel,
} from "@sableui/react"
import { Children, type ReactNode, useMemo } from "react"
import { CATALOG_BY_SLUG } from "../lib/catalog"
import { routeForDoc } from "../lib/markdown-twins"
import { ReadingTable } from "./ReadingTable"

/**
 * A small Markdown renderer for the guides.
 *
 * Deliberately not a Markdown library. The input is not arbitrary Markdown —
 * it is nine files we write and CI regenerates, using headings, paragraphs,
 * lists, tables, fenced code, blockquotes, and four inline forms. A parser for
 * exactly that is ~200 lines, ships nothing, and cannot render something the
 * source does not contain. A general library would add a dependency, a
 * sanitiser decision, and a second styling system to reconcile with Sable's
 * type tiers.
 *
 * The two things it does that a library would not do for free:
 *
 * 1. Code fences render through Sable's own `CodeBlock`, so every sample in
 *    every guide gets a copy button without the guides knowing about it.
 * 2. Relative links are resolved against the file's published address
 *    (`base`, such as /llms/tasks/nextjs.md) and land on the docs route that
 *    renders that file when there is one, or on the published file. The sources
 *    cross-reference each other by filename (`[nextjs.md](./nextjs.md)`)
 *    because they were written to be read on disk; left alone, every one of
 *    those would 404 on the site.
 */

/* ── Inline ──────────────────────────────────────────────────────────────── */

/** Up to here a code span fits a phone's column with room to spare. */
const SHORT_CODE = 24

/**
 * How a piece of code wraps. A name, a flag or a short command stays on one
 * line: broken at its hyphen, `--code` reads as two things. Anything longer
 * wraps, inside a word if it must, so it never widens the page.
 */
export function codeWrap(children: ReactNode): string {
	return Children.toArray(children).join("").length <= SHORT_CODE ? "whitespace-nowrap" : "wrap-break-word"
}

/** Every inline code span on the site. */
export function InlineCode({ children }: { children: ReactNode }) {
	return <Code className={codeWrap(children)}>{children}</Code>
}

/** `**bold**`, `` `code` ``, `[text](href)`, `*em*` — in one pass, in order. An
 * asterisk inside a code span (`@radix-ui/*`) does not close the bold around it,
 * and a double-backtick span can hold backticks of its own. */
const INLINE = /(``.+?``(?!`)|`[^`]+`)|(\*\*(?:`[^`]*`|[^*`])+\*\*)|(\[[^\]]+\]\([^)]+\))|(\*(?![\s*])(?:`[^`]*`|[^*`])+\*)/g

/** A plain text link: the font's own underline, and Sable's focus ring. */
export const TEXT_LINK = "link-underline motion-interactive text-foreground hover:text-muted-foreground"

/**
 * The guides cross-reference each other by filename, which is what an agent on
 * disk needs. A link that opens a page here is named for that page instead.
 */
const GUIDE_TITLES: Record<string, string> = {
	"getting-started": "Get started",
	"build-with-sable": "Build with Sable",
	"writing-a-creative-brief": "Creative brief",
	"deciding-the-details": "Deciding the details",
	nextjs: "Next.js",
	"color-mode": "Color mode and themes",
	"converting-an-app": "Migrate an app",
	"migrating-from-shadcn": "Migrate from shadcn/ui",
	troubleshooting: "Troubleshooting",
	"ios-prototype": "iOS prototypes",
	themes: "Presets",
	customize: "Canvas",
}

function linkLabel(raw: string, href: string): string {
	if (!/^[a-z0-9-]+\.md$/.test(raw)) return raw
	const slug = href.replace(/^\//, "").replace(/#.*$/, "")
	const component = CATALOG_BY_SLUG[slug]?.name
	return GUIDE_TITLES[slug] ?? (component ? componentLabel(component) : raw)
}

function resolveHref(href: string, base?: string): { href: string; internal: boolean } {
	if (href.startsWith("#")) return { href, internal: true }
	if (base && !href.startsWith("/") && !/^[a-z][a-z0-9+.-]*:/i.test(href)) {
		const url = new URL(href, `https://docs.invalid${base}`)
		const route = routeForDoc(url.pathname)
		return { href: route ? `/${route}${url.hash}` : `${url.pathname}${url.hash}`, internal: true }
	}
	return { href, internal: href.startsWith("/") }
}

function renderInline(text: string, keyPrefix: string, base?: string): ReactNode[] {
	const out: ReactNode[] = []
	let last = 0
	let index = 0

	for (const match of text.matchAll(INLINE)) {
		const start = match.index ?? 0
		if (start > last) out.push(text.slice(last, start))
		const token = match[0]
		const key = `${keyPrefix}-${index++}`

		if (token.startsWith("`")) {
			out.push(
				<InlineCode key={key}>{token.startsWith("``") ? token.slice(2, -2).trim() : token.slice(1, -1)}</InlineCode>,
			)
		} else if (token.startsWith("**")) {
			// Recurse: the sources routinely bold a sentence that contains inline
			// code ("**Every `Pill` was a 7.5px sliver**"), and rendering the inner
			// text flat printed the backticks.
			out.push(
				<strong key={key} className="text-foreground">
					{renderInline(token.slice(2, -2), `${key}b`, base)}
				</strong>,
			)
		} else if (token.startsWith("[")) {
			const split = token.indexOf("](")
			const raw = token.slice(1, split)
			const { href, internal } = resolveHref(token.slice(split + 2, -1), base)
			const label = linkLabel(raw, href)
			out.push(
				<a
					key={key}
					href={href}
					{...(internal
						? {}
						: { target: "_blank", rel: "noreferrer noopener" })}
					className={TEXT_LINK}
				>
					{label}
				</a>,
			)
		} else {
			out.push(
				<em key={key}>{renderInline(token.slice(1, -1), `${key}e`, base)}</em>,
			)
		}
		last = start + token.length
	}

	if (last < text.length) out.push(text.slice(last))
	return out
}

/** The code spans of a plain string (`sable init`), and nothing else. */
export function codeSpans(text: string): ReactNode {
	if (!text.includes("`")) return text
	return text
		.split(/`([^`]+)`/)
		// biome-ignore lint/suspicious/noArrayIndexKey: static content
		.map((part, index) => (index % 2 ? <InlineCode key={index}>{part}</InlineCode> : part))
}

/** One paragraph of a page's running text, in the guides' inline markdown. */
export function Prose({ children }: { children: string }) {
	return <p className="text-body-md max-w-(--measure-prose)">{renderInline(children, "p")}</p>
}

/* ── Blocks ──────────────────────────────────────────────────────────────── */

type Block =
	| { kind: "heading"; level: number; text: string; id: string }
	| { kind: "paragraph"; text: string }
	| { kind: "list"; ordered: boolean; items: { text: string; depth: number }[] }
	| { kind: "code"; code: string; lang?: string }
	| { kind: "table"; head: string[]; rows: string[][] }
	| { kind: "quote"; text: string }

export function slugifyHeading(text: string): string {
	return text
		.toLowerCase()
		.replace(/`/g, "")
		.replace(/[^\w\s-]/g, "")
		.trim()
		.replace(/\s+/g, "-")
}

function splitRow(line: string): string[] {
	// `\|` is a pipe inside a cell, not the edge of one.
	return line
		.trim()
		.replace(/^\||\|$/g, "")
		.split(/(?<!\\)\|/)
		.map((cell) => cell.trim().replace(/\\\|/g, "|"))
}

export function parseMarkdown(source: string): Block[] {
	const lines = source.replace(/\r\n/g, "\n").split("\n")
	const blocks: Block[] = []
	let i = 0

	while (i < lines.length) {
		const line = lines[i]

		if (!line.trim()) {
			i++
			continue
		}

		// Fenced code. Everything until the closing fence is verbatim — no inline
		// parsing, or a `**` in a code sample becomes bold.
		if (line.startsWith("```")) {
			const lang = line.slice(3).trim() || undefined
			const body: string[] = []
			i++
			while (i < lines.length && !lines[i].startsWith("```")) {
				body.push(lines[i])
				i++
			}
			i++ // closing fence
			blocks.push({ kind: "code", code: body.join("\n"), lang })
			continue
		}

		const heading = line.match(/^(#{1,6})\s+(.*)$/)
		if (heading) {
			const text = heading[2].trim()
			blocks.push({
				kind: "heading",
				level: heading[1].length,
				text,
				id: slugifyHeading(text),
			})
			i++
			continue
		}

		// Table: a header row followed by the |---|---| separator.
		if (line.trim().startsWith("|") && lines[i + 1]?.includes("--")) {
			const head = splitRow(line)
			i += 2
			const rows: string[][] = []
			while (i < lines.length && lines[i].trim().startsWith("|")) {
				rows.push(splitRow(lines[i]))
				i++
			}
			blocks.push({ kind: "table", head, rows })
			continue
		}

		if (line.startsWith("> ")) {
			const body: string[] = []
			while (i < lines.length && lines[i].startsWith("> ")) {
				body.push(lines[i].slice(2))
				i++
			}
			blocks.push({ kind: "quote", text: body.join(" ") })
			continue
		}

		const bullet = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
		if (bullet) {
			const ordered = /\d/.test(bullet[2])
			const baseIndent = bullet[1].length
			const items: { text: string; depth: number }[] = []
			while (i < lines.length) {
				const next = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/)
				if (next) {
					// Indentation carries meaning here: token-intent.md nests each
					// token's "Not …" contrast under the token it belongs to, and
					// flattening it puts the correction on the same footing as the
					// definition it is correcting.
					const indent = next[1].replace(/\t/g, "    ").length - baseIndent
					items.push({ text: next[3], depth: Math.min(Math.max(indent, 0) / 4, 3) | 0 })
					i++
					continue
				}
				// A wrapped continuation line belongs to the item above it. The
				// sources hard-wrap at ~80 columns, so nearly every list item has one.
				if (lines[i].trim() && lines[i].startsWith("  ") && items.length) {
					items[items.length - 1].text += ` ${lines[i].trim()}`
					i++
					continue
				}
				break
			}
			blocks.push({ kind: "list", ordered, items })
			continue
		}

		// Paragraph: run to the next blank line, joining the hard wraps.
		const body: string[] = []
		while (
			i < lines.length &&
			lines[i].trim() &&
			!lines[i].startsWith("```") &&
			!/^#{1,6}\s/.test(lines[i]) &&
			!lines[i].trim().startsWith("|") &&
			!lines[i].startsWith("> ") &&
			!/^(\s*)([-*]|\d+\.)\s+/.test(lines[i])
		) {
			body.push(lines[i].trim())
			i++
		}
		if (body.length) blocks.push({ kind: "paragraph", text: body.join(" ") })
		else i++
	}

	return blocks
}

const HEADING_CLASS: Record<number, string> = {
	1: "text-heading-1",
	// The same tiers as a page's Section (docs-ui): a step under the page title.
	2: "text-heading-3",
	3: "text-heading-4",
	4: "text-title-lg",
	5: "text-title-sm",
	6: "text-title-sm",
}

function Block({ block, index, base }: { block: Block; index: number; base?: string }) {
	switch (block.kind) {
		case "heading": {
			const Tag = `h${Math.min(block.level, 6)}` as "h2"
			return (
				<Tag
					id={block.id}
					className={cn(
						HEADING_CLASS[block.level],
						// The scroll offset clears the sticky top bar, so an anchored
						// heading does not land underneath it.
						"scroll-mt-24",
						// Above a heading is over twice what is below it (each block's mt-4).
						block.level === 1 ? "mb-4" : block.level === 2 ? "mt-14 first:mt-0" : "mt-10 first:mt-0",
					)}
				>
					{renderInline(block.text, `h${index}`, base)}
				</Tag>
			)
		}
		case "paragraph":
			return (
				<p className="text-body-md mt-4 max-w-(--measure-prose) first:mt-0">
					{renderInline(block.text, `p${index}`, base)}
				</p>
			)
		case "list": {
			const Tag = block.ordered ? "ol" : "ul"
			return (
				<Tag
					className={cn(
						"mt-4 max-w-(--measure-prose) text-pretty first:mt-0",
						block.ordered ? "sable-list-numbered" : "sable-list",
					)}
				>
					{block.items.map((item, itemIndex) => (
						<li
							// Items have no identity of their own; the list is static once
							// parsed, so position is a stable key.
							// biome-ignore lint/suspicious/noArrayIndexKey: static parsed content
							key={itemIndex}
							className={cn(
								item.depth === 1 && "ms-5",
								item.depth >= 2 && "ms-10",
							)}
						>
							{renderInline(item.text, `li${index}-${itemIndex}`, base)}
						</li>
					))}
				</Tag>
			)
		}
		case "code":
			return (
				<div className="mt-4 first:mt-0">
					<CodeBlock code={block.code} />
				</div>
			)
		case "quote":
			return (
				<blockquote className="text-body-md mt-4 max-w-(--measure-prose) ps-5 text-muted-foreground first:mt-0">
					{renderInline(block.text, `q${index}`, base)}
				</blockquote>
			)
		case "table":
			return (
				// On the page, not in a card: text and rules keep the column's edge.
				<div className="mt-4 first:mt-0">
					<ReadingTable
						head={block.head.map((cell) => renderInline(cell, `th${index}`, base))}
						rows={block.rows.map((row, rowIndex) =>
							row.map((cell, cellIndex) => renderInline(cell, `td${index}-${rowIndex}-${cellIndex}`, base)),
						)}
					/>
				</div>
			)
	}
}

export interface HeadingEntry {
	id: string
	text: string
	level: number
}

/** The h2s of a document, for an on-page table of contents. */
export function outline(source: string): HeadingEntry[] {
	return parseMarkdown(source)
		.filter(
			(block): block is Extract<Block, { kind: "heading" }> =>
				block.kind === "heading" && block.level === 2,
		)
		.map((block) => ({ id: block.id, text: block.text, level: block.level }))
}

export function Markdown({
	source,
	/** Drop the document's own h1 — the page already renders a title. */
	skipTitle = false,
	/** The file's published address (/llms/tasks/nextjs.md), for its relative links. */
	base,
}: {
	source: string
	skipTitle?: boolean
	base?: string
}) {
	const blocks = useMemo(() => {
		const parsed = parseMarkdown(source)
		// Drop the document's own title heading whatever LEVEL it is — the page
		// header above already carries it. Keying on `h1` was not enough:
		// token-intent.md is generated as a fragment and opens on `## Token
		// intent`, so the page rendered its title twice.
		if (skipTitle && parsed[0]?.kind === "heading") return parsed.slice(1)
		return parsed
	}, [source, skipTitle])

	return (
		<div>
			{blocks.map((block, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: static parsed content
				<Block key={index} block={block} index={index} base={base} />
			))}
		</div>
	)
}

/**
 * Jump to a heading. Deliberately does NOT touch the hash: the whole router is
 * hash-based, so writing a fragment would be read as a route change and
 * navigate away from the page the reader is on.
 */
export function scrollToHeading(id: string): void {
	document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
}
