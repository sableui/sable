import type { ComponentMeta } from "../../lib/meta"

export const middleTruncateMeta: ComponentMeta = {
	name: "MiddleTruncate",
	summary:
		"Middle-truncates a long string (hash, address, signature) to `5J7s…8xQp`, keeping the start and end legible while preserving the full value on hover. With `fit` it shortens by width, for a long name whose end matters.",
	status: "stable",
	keywords: [
		"truncate",
		"middle truncate",
		"hash",
		"identifier",
	],
	usage: {
		description: "Use MiddleTruncate when both the beginning and end of a long identifier must remain visible.",
		bestPractices: [
			{
				guidance: "do",
				description: "Use it for hashes, addresses, long filenames, URLs, or generated IDs.",
			},
			{
				guidance: "do",
				description: "Provide the full value through title text, copy action, or surrounding detail when needed.",
			},
			{
				guidance: "do",
				description: "For names people read, whose end tells them apart (\"Symphony No. 5 … IV. Allegro\"), pass `fit` and a type utility: `<MiddleTruncate fit text={title} className=\"text-body-md\" />`. It shortens only when there is no room. In an Entity row, use its `titleTruncate=\"middle\"`.",
			},
			{
				guidance: "dont",
				description: "Do not use MiddleTruncate for human prose where the middle words carry meaning.",
			},
			{
				guidance: "dont",
				description: "Do not middle-truncate a value with no way to obtain it in full. Truncation removes characters from the page, so the value needs a copy affordance beside it: an icon Button with useCopy, as in the Copyable value example.",
			},
		],
	},
	related: {
		components: ["Code", "Button"],
	},
	props: [
		{
			name: "text",
			type: "string",
			description: "The full string to render. When it is truncated, the full value is also set as the title attribute (a pointer tooltip).",
		},
		{
			name: "startChars",
			type: "number",
			default: "6",
			description: "How many leading characters to keep before the ellipsis. Not used with fit, which keeps as many as there is room for.",
		},
		{
			name: "endChars",
			type: "number",
			default: "6",
			description: "How many trailing characters to keep after the ellipsis. With fit, 16 unless set.",
		},
		{
			name: "fit",
			type: "boolean",
			default: "false",
			description: "Shorten by width instead of by count: whole when there is room, otherwise the start gives way and the last endChars stay, from a word boundary when one is near. It fills its container's width as a block.",
		},
	],
	tokensUsed: [],
	a11y: [
		"When truncated, the visible abbreviation is aria-hidden and a visually hidden copy carries the full value, so screen readers announce the whole string. The title attribute holds it too, for a pointer tooltip only.",
		"Renders the string verbatim when it is too short to benefit from truncation, so no value is hidden needlessly.",
	],
	examples: [
		{
			label: "API key",
			code: '<MiddleTruncate text="demo_key_7f3a9c2e5b8d1f4a6c0e9b3d7a2f5c8e1b4" />',
		},
		{
			label: "Custom start/end counts",
			code: '<MiddleTruncate text="9f2c4e7a1b3d5f60c8e2a4b6d8f0e1c3a5b7d9f2" startChars={4} endChars={4} />',
		},
		{
			label: "A name whose end matters",
			code: '<div className="w-56"><MiddleTruncate fit className="text-body-md" text="Symphony No. 5 in C minor, Op. 67: IV. Allegro" /></div>',
		},
		{
			label: "Copyable value",
			code: 'const { copy, copied } = useCopy(commitHash)\n<Row gap={1}><MiddleTruncate text={commitHash} /><Button variant="ghost" size="icon-xs" aria-label="Copy commit hash" onClick={copy}><span aria-hidden="true" className="motion-icon-swap"><span data-active={!copied} className="inline-flex"><Icon name="copy" /></span><span data-active={copied} className="inline-flex"><Icon name="check" /></span></span></Button><span role="status" className="sr-only">{copied ? "Copied" : ""}</span></Row>',
		},
	],
}
