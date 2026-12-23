"use client"

import { type ComponentPropsWithRef, type CSSProperties, useMemo } from "react"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "../../lib/cn"
import { COLOR_SCOPE_EASED, type ColorScopeInput, type ColorScopeOptions, deriveColorScope } from "../../lib/color-scope"

export interface ColorScopeProps extends ComponentPropsWithRef<"div">, ColorScopeOptions {
	/**
	 * The colour to build from: an API's artwork colour, `colorFromArtwork()`, or
	 * any CSS colour value (see ColorScopeInput). Null or unreadable leaves the
	 * theme's own colours in place, so a cover that is still loading needs no branch.
	 */
	seed: ColorScopeInput | null | undefined
	/** Put the scope on your own element instead of a `<div>`: `render={<main />}`. */
	render?: useRender.RenderProp
}

/**
 * Before there is a seed, the eased values stand at the theme's own colours, so
 * the first seed eases in from what is on screen instead of from nothing.
 */
const RESTING = Object.fromEntries(COLOR_SCOPE_EASED.map((name) => [`--scope-${name}`, `var(--${name})`]))

/** A stable key for a colour, so an inline `{ l, c, h }` does not re-derive every render. */
const keyOf = (value: unknown) => JSON.stringify(value) ?? ""

/**
 * Re-colours everything inside it from one colour that arrives with the content.
 *
 * It paints its own ground and ink, because the contrast it guarantees is
 * between its own tokens. Popups opened from inside carry the scope across the
 * portal (lib/portal-theme-scope.tsx), and follow it while they are open, from
 * before it has a seed.
 */
export function ColorScope({ seed, accent, strength, mode, hues, className, style, render, ref, ...props }: ColorScopeProps) {
	const scope = useMemo(
		() => deriveColorScope(seed, { accent, strength, mode, hues }),
		// biome-ignore lint/correctness/useExhaustiveDependencies: compared by value
		[keyOf(seed), keyOf(accent), strength, mode, keyOf(hues)],
	)
	return useRender({
		render: render ?? <div />,
		ref,
		props: {
			// On a caller's element (a Card), that element keeps its own slot name.
			...(render ? null : { "data-slot": "color-scope" }),
			...props,
			"data-color-scope": scope ? (strength ?? "ambient") : undefined,
			// Still a scope while it waits: popups opened inside watch it for the seed.
			"data-color-scope-waiting": scope ? undefined : "",
			className: cn("bg-background text-foreground", scope?.mode, className),
			style: { ...(scope ? { ...scope.vars, colorScheme: scope.mode } : RESTING), ...style } as CSSProperties,
		},
		defaultTagName: "div",
	})
}
ColorScope.displayName = "ColorScope"
