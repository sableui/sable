import type { ComponentMeta } from "../../lib/meta"

export const codeBlockMeta: ComponentMeta = {
	name: "CodeBlock",
	summary:
		"Multi-line code surface. Optional header bar carries a filename and a copy affordance; the body is a horizontally scrollable monospace pre. Syntax highlighting is opt-in: pass a highlighter per block or once via CodeHighlightProvider (the package ships none).",
	status: "stable",
	keywords: [
		"code block",
		"snippet",
		"pre",
		"example",
		"terminal output",
		"console output",
	],
	usage: {
		description: "Use CodeBlock for multiline code samples that users may read, inspect, or copy.",
		anatomy: [
			{ name: "CodeBlock", required: true, description: "The surface: optional filename header, copy affordance, scrollable pre." },
			{ name: "CodeHighlightProvider", required: false, description: "Optional app-level wrapper that supplies one highlighter to every CodeBlock inside it." },
		],
		bestPractices: [
			{
				guidance: "do",
				description: "Give the snippet a filename, or a sentence of surrounding copy, when it helps readers and agents place it.",
			},
			{
				guidance: "do",
				description: "Keep examples complete enough to teach the intended pattern.",
			},
			{
				guidance: "do",
				description: "Wire highlighting once with CodeHighlightProvider and map token colors to semantic tone tokens (keywords → tone-1, strings → success, comments → muted-foreground), so code follows the theme instead of a fixed palette.",
			},
			{
				guidance: "dont",
				description: "Do not put short inline identifiers in a CodeBlock; use Code for those.",
			},
			{
				guidance: "dont",
				description: "Do not use a CodeBlock for a build, deploy or request log. LogViewer keeps the numbers, times and levels in columns, opens at the first error and follows a running stream.",
				instead: ["LogViewer"],
			},
			{
				guidance: "dont",
				description: "Do not paste code with the indentation the surrounding file had. A block indented to sit inside your JSX shows the reader leading whitespace that is not part of the example.",
			},
		],
	},
	related: {
		components: [
			"Code",
			"LogViewer",
		],
	},
	props: [
		{
			name: "code",
			type: "string",
			description: "The code to display. Always what the copy button copies, whatever the highlighter renders.",
		},
		{
			name: "filename",
			type: "string",
			description: "Optional filename shown in the header bar.",
		},
		{
			name: "showCopy",
			type: "boolean",
			default: "true",
			description: "Show the copy affordance — in the header bar with a filename, floating in the corner without one.",
		},
		{
			name: "highlight",
			type: "((code: string) => ReactNode) | false",
			description: "Highlighter for this block; overrides CodeHighlightProvider. false renders plain text inside a provider.",
		},
		{
			name: "prompt",
			type: "string",
			description: "A shell prompt (\"$\", \">\"). Makes it a one-line command: the prompt is dimmed and unselectable, the line truncates, and copy takes only code.",
		},
		{
			name: "wrap",
			type: "boolean",
			default: "false",
			description: "Wrap long lines instead of scrolling them. For prose in a code face (a prompt to paste into an agent, a log line); code keeps scrolling, since wrapping breaks its indentation.",
		},
		{
			name: "copyLabel",
			type: "string",
			default: '"Copy code" ("Copy command" with prompt)',
			description: "Accessible name of the copy button. Its 32px box keeps a 44px touch target under a coarse pointer.",
		},
		{
			name: "copiedLabel",
			type: "string",
			default: '"Copied"',
			description: "Announced through a polite live region once the code is copied.",
		},
	],
	subcomponents: [
		{
			name: "CodeHighlightProvider",
			type: "{ highlight: (code: string) => ReactNode; children: ReactNode }",
			description: "Supplies one highlighter to every CodeBlock beneath it, so an app wires highlighting once. Map the highlighter's token colors to Sable tone tokens so code follows the theme.",
		},
	],
	tokensUsed: ["border", "muted", "muted-foreground", "foreground"],
	motion: [
		{
			slot: "arrival",
			recipe: "none",
			part: "Root",
			why: "Code is reading content and arrives with the page or message it belongs to. An entrance of its own would delay the text someone came to copy.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "Copy button",
			why: "The copy button is a quiet ghost icon in the corner of a block. Its hover fill is what tells the pointer it is a control and not decoration.",
		},
		{
			slot: "transition",
			recipe: "motion-icon-swap",
			part: "Copy glyph",
			why: "The copy mark turning into a check is the only proof the clipboard took the text. Snapped between frames it was easy to miss at the edge of a block; the swap reads as one mark being replaced.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "Root",
			why: "Copying is instant. There is no in-between worth showing, and a spinner for a clipboard write would read as a slow one.",
		},
	],
	a11y: [
		"Code renders inside a <pre><code> for correct semantics and screen-reader handling.",
		"Copy is the ghost icon Button with `useCopy`, which guards clipboard access for SSR safety.",
		"A successful copy is announced as \"Copied\" through a polite role=status region that is always mounted; the button keeps its label, which names what it does. Both glyphs are aria-hidden.",
	],
	examples: [
		{
			label: "With filename + copy",
			code: '<CodeBlock filename="cn.ts" code={"import { clsx } from \\"clsx\\"\\nexport const cn = clsx"} />',
		},
		{
			label: "With a highlighter for the whole app",
			code: '<CodeHighlightProvider highlight={(code) => <span dangerouslySetInnerHTML={{ __html: highlightToHtml(code) }} />}><CodeBlock code={"const a = 1"} /></CodeHighlightProvider>',
		},
		{
			label: "No header",
			code: '<CodeBlock showCopy={false} code={"type Size = \\"sm\\" | \\"md\\"\\nconst size: Size = \\"md\\""} />',
		},
	],
}
