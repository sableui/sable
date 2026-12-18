import type { Foundation } from "./types"

const typography: Foundation = {
	slug: "typography",
	title: "Typography",
	summary:
		"Type is a closed vocabulary of paired utilities. Each one bundles size, weight, line-height and tracking, and is picked by role rather than by size.",
	headline: "7 families · 8 everyday tiers · 2 text colors · 1 utility per text node",
	vocabularies: [
		{
			title: "The everyday set",
			note: "Product UI is built almost entirely from these eight. Reach outside them on purpose.",
			terms: [
				{ name: "text-heading-1", value: "36px · 600", use: "The page title. Exactly one per route." },
				{ name: "text-heading-2", value: "28px · 600", use: "A major section of the page." },
				{ name: "text-title-lg", value: "16px · 600", use: "Names a component: card, dialog, sheet, list row." },
				{ name: "text-title-sm", value: "14px · 600", use: "Names a dense component: compact card, table section." },
				{ name: "text-body-md", value: "15px · 400", use: "The default paragraph, description and help text." },
				{ name: "text-body-sm", value: "13px · 400", use: "Secondary copy and table cells." },
				{ name: "text-label-lg", value: "14px · 600", use: "Buttons, field labels, tabs." },
				{ name: "text-caption", value: "12px · 400", use: "Timestamps, footnotes, meta rows." },
			],
		},
		{
			title: "The seven families",
			note: "Every tier belongs to one family, and the family is the decision. Size follows from it.",
			terms: [
				{ name: "Display  display-lg…4xl", value: "48–120px · 700–800", use: "Type as image: landing heroes, campaign numbers. Never in product chrome; never two per view." },
				{ name: "Heading  heading-1…4", value: "36 / 28 / 22 / 18px · 600", use: "The document outline (h1–h4). Keep the order; never skip a level to get a size." },
				{ name: "Title  title-lg · title-sm", value: "16 / 14px · 600", use: "Names a UI part without claiming a document heading." },
				{ name: "Body  body-lg/md/sm/xs", value: "17 / 15 / 13 / 12px · 400", use: "Reading text. -lg is the lede (carries text-wrap: pretty); -xs is a dense-UI floor, not a prose size." },
				{ name: "Label  label-lg/md/sm/xs · caption", value: "14 / 12 / 11 / 11px · 600; caption 12 · 400", use: "Functional, scannable text of one to three words, sentence case. Caption is also the group-label tier: nav sections, menu groups." },
				{ name: "Overline  overline", value: "12px · 600 · uppercase, tracked", use: "The eyebrow: an editorial kicker above a marketing heading, at most one per view. Label `eyebrow` renders it. Never product chrome." },
				{ name: "Mono  mono-xl/lg/md/caption/sm", value: "28 / 20 / 13 / 12 / 11px · tabular", use: "Numbers that are the content, IDs, hashes, code, aligned figures." },
			],
		},
		{
			title: "Text color",
			terms: [
				{ name: "text-foreground", value: "full contrast", use: "Primary text: headings, body, values." },
				{ name: "text-muted-foreground", value: "secondary contrast (AA on every surface)", use: "Supporting text: descriptions, captions, meta, placeholders." },
			],
		},
	],
	rules: [
		{
			rule: "One paired utility per text node. Compose it with a color and margin only.",
			why: "Each utility is a tuned set of size, weight, leading and tracking. Splitting it into text-* + font-* + tracking-* breaks the tuning and every theme override of it.",
			enforcedBy: "sable-lint: decomposed-type",
		},
		{
			rule: "Pick the tier by role, not by the size it renders at.",
			why: "A card title is title-lg even when body-lg is the same size: role fixes the weight (600 vs 400) and the rhythm around it.",
		},
		{
			rule: "Two text colors: foreground and muted-foreground.",
			why: "Both are contrast-tested against every surface in every theme. A third grey, or an opacity step, is untested contrast.",
		},
		{
			rule: "One heading-1 per route; headings descend without skipping levels.",
			why: "The heading outline is how screen-reader users navigate a page. Restyle with a tier rather than jumping a level for its size.",
		},
		{
			rule: "Hierarchy comes from a clear jump (heading → title → body), then weight and space, before size. One screen needs few sizes: a title, a heading or two, body, a label and a caption.",
			inspect: ["type-size-count"],
			why: "Two sizes one step apart read as the same level. Space and weight separate levels more cheaply than another size. A screen with a dozen font sizes has no levels left to read, and looks cluttered before anyone can say which element is wrong.",
		},
		{
			rule: "Cap reading text at --measure-prose (about 66 characters a line).",
			inspect: ["measure"],
			why: "Past roughly 75 characters the eye loses the line return; under 45 the eye returns too often. A wide region can still hold a reading column. The token is in em, not ch, so the column keeps its width when the web font replaces the fallback.",
		},
		{
			rule: "Numbers that must align use a mono tier (tabular figures).",
			why: "Proportional digits change width as values update, so totals and columns shimmy.",
		},
		{
			rule: "Paragraphs align to the start. Centre only a short heading and a lede of up to four lines.",
			inspect: ["centred-paragraph"],
			why: "A centred paragraph has no fixed edge for the eye to return to, so every line starts somewhere new. text-start, not text-left, so it mirrors under RTL.",
		},
		{
			rule: "Text of different sizes on one line shares a baseline: <Row align=\"baseline\">, or items-baseline.",
			inspect: ["shared-baseline"],
			why: "A 28px value beside a 13px unit, or a title beside its timestamp, looks misaligned when their boxes are centred or top-aligned, because the eye reads the line the letters sit on. Centre only when the neighbour is not text: an icon, an avatar, a control.",
		},
		{
			rule: "One family carries the product. A second face is a display face, and it contrasts clearly with the first.",
			why: "A theme has a sans, a mono and an optional display (fonts.display, which reaches the display tiers and heading-1 only). A serif over a sans reads as a decision; two similar sans faces read as a mistake. A display face is drawn for large sizes and tires the eye in paragraphs, which is why it never reaches body tiers.",
		},
		{
			rule: "Punctuation hangs outside the text edge: a quotation's opening mark with sable-quote, a list's markers with sable-list.",
			why: "A quote mark or bullet set inside the column pushes the first letter in, so the left edge of the text looks dented. Hung, the letters share one edge. Only Safari implements hanging-punctuation, so sable-quote draws the marks itself and places the first outside the edge, the same in every browser; write the text without typed quote marks.",
			inspect: ["hanging-quote"],
		},
		{
			rule: "text-wrap: balance on headings, pretty on ledes, neither on long prose.",
			inspect: ["orphaned-heading"],
			why: "balance evens short headlines; pretty only refuses a one-word last line. Both cost layout work that long prose does not repay.",
		},
		{
			rule: "To make all the type smaller or larger, set the base: --type-base: 14 (a unitless px number; 16 is the default). Never retune tiers one by one for it.",
			why: "Every tier is authored on a 16px base and keeps its ratio to it, so one number rebuilds the whole scale, headings to captions, and the baseline step and spacing follow the body. Shrinking tiers individually breaks the ratios between them. Set it on :root, a theme scope or a preset (tokens.shared[\"type-base\"]) so the rhythm follows too.",
		},
		{
			rule: "A screen read from further away is the same scale, larger: data-screen on <html> (kiosk 1.25, tv 1.5, presentation 2), which multiplies the type, the spacing and the control ladder together. Never a per-element multiplier (calc(40px * var(--scale))), viewport-unit font sizes or browser zoom.",
			why: "A kiosk, a TV and a slide are one design at different viewing distances. At three metres text needs about one and a half times its desk size, and so do the gaps and the controls; one multiplier moves all three, so the proportions that work at a desk still hold. Sizes multiplied one element at a time drift apart, and the screen then looks oversized on a laptop and uneven on the TV. sable docs building-a-page has the table and what does not follow the scale.",
		},
		{
			rule: "Inside a Workspace, a panel's title is text-ui-title (14px · 600); compact text-title-lg resolves to it. Code follows too: text-mono-md and text-mono-caption compress to 12 / 11px at their own weight, so a CodeBlock matches the inputs beside it. A reading view inside the tool (an overview, a document, a long form) is wrapped in <Density value=\"comfortable\"> and gets the page tiers back.",
			why: "The compact register remaps page tiers onto the 10-12px chrome ramp, which is right for chrome and wrong for prose: an issue overview set in a tool rendered its paragraphs at 11px. The remap stops at a comfortable boundary, so the wrapper is the whole fix.",
		},
		{
			rule: "A mark attached to a line of type (a dot, a bullet, a timeline marker, a leading icon) sits in a box one line tall (h-[1lh] items-center) and is sized in em.",
			why: "1lh is the line-height of the text beside it, so the mark centres on that line in every tier, density and theme. A px size with a mt-[3px] nudge is right for one font at one size and wrong everywhere else.",
		},
	],
	noGos: [
		{
			never: "list-inside on a list, or a bullet typed or drawn inside the text column.",
			instead: "sable-list or sable-list-numbered on the native <ul> or <ol>.",
			why: "A marker inside the column indents the first line only, so wrapped lines start to its left and the text edge breaks at every item.",
			enforcedBy: "sable-lint: list-inside",
			inspect: ["inline-list-marker"],
		},
		{
			never: "Opacity on text (text-foreground/60, opacity-70 on a paragraph).",
			instead: "text-muted-foreground.",
			why: "An alpha step over an unknown surface has unknown contrast, and it shifts per theme.",
			enforcedBy: "sable-lint: text-opacity",
		},
		{
			never: "A hand-picked size, weight or tracking (text-[15px], font-medium, tracking-wide).",
			instead: "The paired utility for the role.",
			why: "Off-vocabulary type cannot be retuned by a theme or the customizer, so it drifts the moment either changes.",
			enforcedBy: "sable-lint: decomposed-type",
		},
		{
			never: "Uppercase in product chrome: nav and menu group labels, page eyebrows, table headers, section titles.",
			instead: "Sentence-case text-caption or text-label-md in muted-foreground; hierarchy from size, weight and space.",
			why: "Tracked capitals spread across a UI read as shouting and slow word recognition. The eyebrow tier (text-overline, or Label `eyebrow`) is an editorial accent: at most one per marketing view. text-label-xs is a sentence-case label, not an eyebrow.",
		},
		{
			never: "Display tiers inside product UI, or two display sizes in one view.",
			instead: "heading-1 for a page title; mono-xl for a metric.",
			why: "Display is type as image. In chrome it competes with the content it is supposed to frame.",
		},
		{
			never: "Justified text, a centred paragraph, or reading copy below body-sm.",
			inspect: ["justified-text", "small-reading-text"],
			instead: "Start-aligned and ragged at body-md; body-xs only for dense data.",
			why: "Justification opens rivers on the web, which has no hyphenation control; 12px prose fails people with low vision.",
		},
		{
			never: "Changing the root font-size (html { font-size: 14px }) to make a product denser.",
			instead: "--type-base: 14, with Workspace or <Density value=\"compact\"> for denser controls.",
			why: "The root also sizes every rem the app wrote: widths, insets, media queries. --type-base moves only the type and the rhythm built on it, and density moves the controls, so each can be chosen on its own.",
		},
		{
			never: "A new font family, or raw font-feature-settings / font-variation-settings.",
			instead: "The theme's sans, mono and optional display; font-variant-numeric and font-weight.",
			why: "Raw axis tags silently do nothing on a fallback font, and every theme declares a fallback stack.",
		},
	],
	details: [
		{
			title: "Steady numbers",
			before: '<span className="text-body-md">{price}</span>',
			after: '<span className="text-mono-md">{price}</span>',
			why: "Mono tiers set tabular-nums, so a ticking value stops nudging its neighbors sideways.",
		},
		{
			title: "Optically centred labels",
			before: "<button className=\"h-(--control-md) px-4 items-center\">Save</button>",
			after: "<Button>Save</Button>  {/* label wrapped in .sable-label-trim */}",
			why: "text-box: trim-both cap alphabetic centres the cap-height band the eye reads, not the line box. Measured: Helvetica otherwise sits a full 1px high on a 40px control.",
		},
		{
			title: "A marker centred on its line",
			before: '<span className="mt-[5px] size-2 rounded-full bg-primary" />',
			after: '<span className="flex h-[1lh] items-center"><span className="size-[0.5em] rounded-full bg-primary" /></span>',
			why: "The wrapper is exactly one line of the adjacent text tall, so the dot centres on the first line whatever the tier; em sizing keeps it in proportion when the type scales. Stepper indicator=\"dot\" is built this way.",
		},
		{
			title: "Balanced headings",
			before: '<h2 className="text-heading-2">Ship faster with fewer review rounds</h2>',
			after: '<h2 className="text-heading-2 text-balance">Ship faster with fewer review rounds</h2>',
			why: "Evens line lengths so a two-line heading does not end on a single orphaned word.",
		},
		{
			title: "Secondary text without opacity",
			before: '<p className="text-foreground/60">Updated 2m ago</p>',
			after: '<p className="text-caption text-muted-foreground">Updated 2m ago</p>',
			why: "muted-foreground is contrast-tested on every surface; a 60% alpha is not.",
		},
	],
	related: ["spacing", "accessibility", "sable token typography", "sable token typographyOverrides"],
}

export default typography
