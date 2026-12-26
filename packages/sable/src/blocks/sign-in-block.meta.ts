import type { BlockMeta } from "../lib/meta"

export const signInBlockMeta: BlockMeta = {
	name: "SignInBlock",
	family: "Auth",
	kind: "card",
	width: { min: "18rem", max: "20rem" },
	summary: "A sign-in card: labeled email and password fields, a primary Sign in, and a passkey alternative under an \"or\" separator.",
	intent:
		"Reach for this wherever someone signs in inside a surface you already have — a Sheet, a Dialog, a gated panel. For a whole sign-in route with brand art beside the form, start from the AuthPage page shell instead.",
	notes: [
		"One primary action. The passkey is an outline Button under a labeled Separator, so it reads as an alternative, not a second submit.",
		"The fields are a real <form>: Enter submits, and the browser's password manager recognizes the autocomplete hints.",
		"framed={false} keeps the padding and drops the surface, for a Sheet or Dialog that is already the frame.",
	],
	a11y: [
		"Each input has one visible label, tied to it by Field. A placeholder is not a label: it goes as soon as someone types.",
		"`onSignIn` receives \"password\" or \"passkey\", so focus and error handling stay with the caller's auth flow.",
	],
}
