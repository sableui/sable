import { componentLabel } from "@sableui/react"

/** A component's display name, in sentence case like the rest of the site's UI
 * text: `StatusDot` → "Status dot", `OtpField` → "OTP field". An acronym keeps
 * its capitals; the export name stays as it is in code. */
export function componentName(name: string): string {
	return componentLabel(name)
}
