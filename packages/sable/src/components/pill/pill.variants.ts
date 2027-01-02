import { cva } from "class-variance-authority"
import { PALETTE_COLORS } from "../../lib/palette"

/**
 * A chip someone clicks. Three appearances, three sizes, one `selected` state each:
 *
 * - `solid` (default): the filter-row chip. Rests on the secondary surface;
 *   `selected` lifts it onto the primary surface so the active filter reads at
 *   a glance.
 * - `outline`: the quiet chip, for choices that annotate other content — a
 *   reaction under a message, a tag on a card — where a filled chip would
 *   compete with what it annotates. Rests as a hairline on its surface;
 *   `selected` (the reader's own choice) takes a primary tint and a soft
 *   primary edge — distinct from rest without a heavy dark outline.
 *
 * - `ghost`: no chip at rest, as a ghost Button has none: the content alone,
 *   with a hover fill off the surface it sits on. For a run of small toggles
 *   that hang off other content (the reactions under a message), where a row
 *   of hairline capsules outweighs the two emoji it holds. `selected` takes
 *   the primary tint with no edge, so the reader's own choice is the one chip
 *   in the row.
 *
 * All sizes are fixed heights. md sits on the density ladder's xs control
 * height (28px), sm is 24px — the touch-target floor, deliberately NOT a
 * ladder step, so a compact scope cannot shrink it under 24. md used to be
 * padding-sized (~18px) while sm was 28px, so the "small" chip was the taller
 * one. A fixed-height chip centred with `items-center` needs no optical nudge,
 * so all drop it. Semantic tokens only — theme-safe in light and dark.
 *
 * `lg` sits on `--control-sm` (32px, compact 28), the rung the spacing doctrine
 * gives toolbar controls: Button `sm`, Toggle and SearchInput `sm` stand on it
 * too, so a filter row beside a search field and its buttons is one height. A
 * page toolbar is the case it exists for ("All · Products · Open source" …
 * [Find a project]). md's 28px is the chip under or among content, and no text
 * field shares it — Input / SearchInput `xs` is the inset tool-panel field, a
 * different surface — so md beside a field is always a mismatch.
 */
export const pillVariants = cva(
	"sable-pill inline-flex w-fit items-center whitespace-nowrap rounded-full text-label-md cursor-pointer motion-interactive motion-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:shrink-0",
	{
		variants: {
			appearance: {
				solid: "",
				outline: "border [--pill-border:1px]",
				ghost: "",
			},
			size: {
				lg: "[--pill-height:var(--control-sm)] [--pill-px:--spacing(4)] text-label-lg",
				md: "[--pill-height:var(--control-xs)] [--pill-px:--spacing(3)]",
				sm: "[--pill-height:--spacing(6)] [--pill-px:--spacing(2)] text-label-sm",
			},
			selected: {
				true: "",
				false: "",
			},
			// `neutral` is the chip as described above. A palette family is a
			// category colour (a tag someone picks): the chip paints from the slots
			// its data-palette scope fills, so no step is named here.
			tone: {
				neutral: "",
				red: "",
				orange: "",
				yellow: "",
				green: "",
				teal: "",
				blue: "",
				purple: "",
				pink: "",
			},
		},
		compoundVariants: [
			{ appearance: "solid", selected: true, class: "bg-primary text-primary-foreground hover:bg-primary" },
			{
				appearance: "solid",
				selected: false,
				class: "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
			},
			{
				appearance: "outline",
				selected: true,
				class: "border-primary/40 bg-primary/10 text-foreground hover:bg-primary/15",
			},
			{
				appearance: "outline",
				selected: false,
				// Transparent on whatever it sits on; the hover is derived from that
				// surface (sable-surface-interactive), not a fixed accent fill.
				class: "border-border text-muted-foreground sable-surface-interactive",
			},
			{ appearance: "ghost", selected: true, class: "bg-primary/10 text-foreground hover:bg-primary/15" },
			{ appearance: "ghost", selected: false, class: "text-muted-foreground sable-surface-interactive" },
			// After the neutral looks, so cn's merge lets these win.
			{ appearance: "solid", selected: false, tone: [...PALETTE_COLORS], class: "bg-palette-wash text-palette-text hover:bg-palette-wash-strong hover:text-palette-text" },
			{ appearance: "solid", selected: true, tone: [...PALETTE_COLORS], class: "bg-palette-solid text-palette-solid-ink hover:bg-palette-solid" },
			{ appearance: "outline", selected: false, tone: [...PALETTE_COLORS], class: "border-palette-edge text-palette-text" },
			{ appearance: "outline", selected: true, tone: [...PALETTE_COLORS], class: "border-palette-edge bg-palette-wash text-palette-text hover:bg-palette-wash-strong" },
			{ appearance: "ghost", selected: false, tone: [...PALETTE_COLORS], class: "text-palette-text" },
			{ appearance: "ghost", selected: true, tone: [...PALETTE_COLORS], class: "bg-palette-wash text-palette-text hover:bg-palette-wash-strong" },
		],
		defaultVariants: {
			appearance: "solid",
			size: "md",
			selected: false,
			tone: "neutral",
		},
	},
)
