/**
 * What a control over a picture or a scene is made of. Button and ToggleGroup
 * `variant="floating"` both wear it, so a theme or a `data-floating="glass"`
 * region changes them together. The tokens, and why their contrast holds over
 * any picture, are in styles.css → "Floating controls".
 *
 * `border-floating-edge` is transparent on glass rather than removed: forced
 * colors draws a transparent border, so the control still has an edge there.
 *
 * Kept as literal strings so Tailwind's source scan generates every class.
 */
export const FLOATING_SURFACE =
	"border border-floating-edge bg-floating text-floating-foreground shadow-md backdrop-blur-(--floating-blur) backdrop-saturate-(--floating-saturate)"

/**
 * The states of a single floating control. Focus is a filled layer and a halo,
 * both empty in the solid material, over the base ring, whose width the material
 * sets: a ring when solid, none on glass, where the fill is the sign.
 */
export const FLOATING_STATES =
	"hover:bg-floating-hover active:bg-floating-press disabled:text-floating-disabled-foreground disabled:opacity-(--floating-disabled-opacity) aria-disabled:text-floating-disabled-foreground aria-disabled:opacity-(--floating-disabled-opacity) focus-visible:bg-[image:linear-gradient(var(--floating-focus),var(--floating-focus))] focus-visible:text-floating-focus-foreground focus-visible:ring-(length:--floating-focus-ring) focus-visible:[--tw-ring-offset-shadow:var(--floating-focus-halo)]"

/**
 * Focus for an option inside a floating track. It cannot fill, which is how the
 * pressed option is drawn, so it takes two lines: the tint, then the ink. One of
 * them stands out whatever the option sits on.
 */
export const FLOATING_OPTION_FOCUS =
	"focus-visible:ring-floating-selected focus-visible:ring-offset-2 focus-visible:ring-offset-floating-selected-foreground"
