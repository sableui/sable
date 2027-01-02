/**
 * The box of a text field: corner, outline and fill. FIELD_SHELL builds on it;
 * Select, Combobox and InputGroup wear it with focus and disabled states of
 * their own.
 *
 * The hover step re-points `--field` on the element instead of adding a second
 * background, so a `bg-*` a caller or a variant sets still holds under the pointer.
 */
export const FIELD_BOX =
	"rounded-sm border border-field-border bg-field [&:not(:disabled,[data-disabled],:has(input:disabled))]:hover:[--field:var(--field-hover)]"

/**
 * The field shell — what makes a box read as "a text field you type into".
 *
 * Input, SearchInput and CommandMenuTrigger all wear it. The trigger is a
 * <button>, not an input, but it stands in for a search field in a header, so
 * it has to look exactly like one: the same soft-square corner, the same
 * `field` fill and `field-border` outline, the same 2px focus ring, the
 * same disabled fade. Before this lived in one place the docs header carried a
 * hand-copied version that had already drifted to a third look (a borderless
 * `bg-muted` chip) — every class a valid token, so no lint rule could see it.
 *
 * `field-focus` quiets that ring to the field's own edge when a pointer put the
 * focus there (styles.css); a shell that draws its own ring wears it too.
 *
 * Deliberately NOT in here: height (each caller picks a rung of the control
 * ladder), padding (each caller makes room for its own affordances), type
 * (callers read `useTypeTier()`), and the `aria-invalid` treatment (a button
 * cannot be invalid). Placeholder ink is in, because `placeholder:` is inert
 * on an element without a placeholder.
 *
 * The fill and outline are the theme's `field` / `field-border` pair: outlined
 * on the card by default, a borderless well in a theme that fills its fields.
 * Select, Combobox and InputGroup take the pair from FIELD_BOX and ChatComposer
 * paints it on its own shell, so a theme's choice reaches every field at once.
 *
 * Kept as literal strings so Tailwind's source scan generates every class.
 */
export const FIELD_SHELL =
	`${FIELD_BOX} motion-interactive placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring field-focus disabled:cursor-not-allowed disabled:opacity-50`

/**
 * The 16px iOS floor for a text-entry field in the page register: Safari zooms
 * any focused field under 16px, so on a touch screen below `sm` a field takes the
 * 17px lede tier. `pointer-coarse` is half the condition: width alone also
 * matched a narrow desktop window, where the text only jumped size.
 * Comfortable density only — the reasoning is written down in
 * components/input/input.tsx. Every field that holds typed text wears it, and so
 * does a field-shaped trigger standing in the same form row.
 */
export const MOBILE_FIELD_TIER = "max-sm:pointer-coarse:text-body-lg"

/**
 * A field's inline padding, per rung: `ps-(--field-px)` and friends read it. It
 * starts at the rung's own step and grows with the corner, so a rounded preset
 * keeps its text off the curve and a square one is unchanged (styles.css →
 * "Padding that follows the corner"). The type term covers a field an app sets
 * larger: display type in a pill needs more room than body text does.
 * `--field-radius` is registered as a length in styles.css, so a theme's bare `0` counts.
 */
export const FIELD_PX = {
	sm: "[--field-radius:var(--theme-radius-sm,8px)] [--field-px:max(--spacing(2.5),min((var(--field-radius)-var(--control-sm)*0.4)*4,max(var(--control-sm)*var(--round-inset)+--spacing(0.5),var(--round-inset-type))))]",
	md: "[--field-radius:var(--theme-radius-sm,8px)] [--field-px:max(--spacing(3),min((var(--field-radius)-var(--control-md)*0.4)*4,max(var(--control-md)*var(--round-inset)+--spacing(0.5),var(--round-inset-type))))]",
}

/**
 * The corner of a field that can grow past one line (Textarea, ComboboxChips):
 * the field's, but never more than a one-line pill's, or a tall box under a
 * fully rounded preset turns into a stadium with its text in the curve. Worn
 * with FIELD_PX, which sets the radius it reads.
 */
export const FIELD_RADIUS_MULTILINE = "rounded-surface-[min(var(--field-radius),calc(var(--control-md)/2))]"

/** The field's error treatment, for the elements that can be invalid. */
export const FIELD_INVALID =
	"aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/30"

/**
 * The compact field on the property-grid rung (`size="xs"`): an inset fill with
 * no border, lifting a step on hover. Input, SelectTrigger, ComboboxInput /
 * ComboboxChips and ScrubField all sit on this rung in the same panel, so they
 * are the same shape holding different content. Four hand copies of it had
 * already drifted (Input's had no hover step). Height and padding stay with
 * each caller, as for FIELD_SHELL; the focus ring is FIELD_SHELL's or the
 * caller's own.
 *
 * The fill is the `panel-field` token pair because this rung only lives in a
 * workspace panel; `<Button variant="field">` wears the same pair. Inside a
 * `sable-frame-tool` the corner is the frame's `--panel-field-radius`, concentric
 * with its curve; elsewhere `radius-xs`.
 */
export const FIELD_SHELL_XS = "rounded-surface-[var(--panel-field-radius,var(--radius-xs))] border-transparent bg-panel-field hover:bg-panel-field-hover"
