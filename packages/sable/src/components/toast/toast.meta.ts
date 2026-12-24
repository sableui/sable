import type { ComponentMeta } from "../../lib/meta"

export const toastMeta: ComponentMeta = {
	name: "Toast",
	// A system, not an import: the parts are ToastProvider / toast() / ToastRoot…
	// and nothing is exported as plain `Toast`.
	system: true,
	summary:
		"Imperative notification system over Base UI Toast — auto-dismiss timers, swipe-to-dismiss, focus management, ARIA live-region announcements, and a limit-aware stack. Wrap the app in ToastProvider, then push toasts from anywhere with the global, Sonner-shaped toast() (toast.success/error/info/warning/loading/promise/dismiss) or the useToast() hook inside components.",
	keywords: [
		"toast",
		"notification",
		"snackbar",
		"feedback",
		"success",
		"error",
		"promise",
		"loading",
		"undo",
	],
	usage: {
		description:
			"Use Toast for transient feedback caused by a user action: saved, failed, copied, queued, uploaded, or undone. Use Banner for persistent page/app state and InlineStatus or Field errors for feedback that must remain attached to content.",
		bestPractices: [
			{
				guidance: "do",
				description:
					"Mount one ToastProvider near the app root before any code calls toast() or useToast().",
			},
			{
				guidance: "do",
				description:
					"Use toast.promise for async actions so loading, success, and error states stay tied to one notification.",
			},
			{
				guidance: "do",
				description:
					"Keep toast copy short and outcome-focused. Add an action only when it is immediately useful, such as Undo.",
			},
			{
				guidance: "dont",
				description:
					"Use Toast for critical blockers or persistent outages. Use Banner or Dialog when the user must notice and act.",
				instead: ["Banner", "Dialog"],
			},
			{
				guidance: "dont",
				description:
					"Fire multiple toasts for one operation. Update the same toast when a task progresses.",
			},
			{
				guidance: "dont",
				description:
					"Put the only path to an action in a toast that auto-dismisses. A toast carrying actionProps leaves after ten seconds (longer under a longer provider timeout; the timer waits while the toast is hovered or focused), so an Undo for something that cannot be recovered anywhere else takes timeout: 0. Error toasts wait to be read on their own. When you name a timeout, 5s is the floor: anything shorter cannot be read and acted on.",
			},
		],
		anatomy: [
			{
				name: "Viewport",
				required: true,
				description:
					"The positioned live-region stack rendered by ToastProvider.",
			},
			{
				name: "Surface",
				required: true,
				description:
					"The individual ToastRoot containing title, description, action, and close affordance.",
			},
			{
				name: "Title",
				required: true,
				description:
					"Short outcome text, used as the accessible name.",
			},
			{
				name: "Description",
				required: false,
				description:
					"Optional detail or context beneath the title.",
			},
			{
				name: "Action",
				required: false,
				description:
					"Optional inline action such as Undo or Retry.",
			},
		],
	},
	related: {
		components: ["Banner", "InlineStatus", "Button", "Progress"],
		patterns: ["DashboardPage", "SettingsPage"],
	},
	status: "stable",
	props: [
		{
			name: "ToastProvider",
			type: "{ children, timeout?, limit?, closeIcon?, dismissLabel?, position?, stacked?, viewportClassName? }",
			default: "—",
			description:
				"Wraps Base UI Toast.Provider and renders the themed Viewport + toast list. Mount once near the app root, above any caller of useToast().",
		},
		{
			name: "position",
			type: '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
			default: '"top-right"',
			description: "Screen anchor for the toast stack. A bottom position sits above a BottomNav or a pinned ActionBar when the page has one, and clear of an open Sheet.",
		},
		{
			name: "stacked",
			type: "boolean",
			default: "false",
			description:
				"Stack the toasts like a deck of cards, the newest in front and the older ones peeking out behind it, a step smaller, instead of listing them one under another. Hovering or focusing the stack fans it out into the list. Use it when an app can raise several toasts in a row, so they don't take over the corner of the page.",
		},
		{
			name: "viewportClassName",
			type: "string",
			description:
				"Extra classes merged LAST onto the fixed viewport region — for safe-area insets or an offset (e.g. clearing a sidebar).",
		},
		{
			name: "timeout",
			type: "number",
			default: "5000",
			description:
				"Default auto-dismiss time in ms for toasts. 0 keeps a toast until it is dismissed. Error and loading toasts default to 0 regardless of this value, and a toast carrying actionProps stays twice this long and at least 10000; a per-toast timeout overrides all of them.",
		},
		{
			name: "limit",
			type: "number",
			default: "3",
			description:
				"Maximum toasts shown at once; older toasts are pushed out when the limit is exceeded.",
		},
		{
			name: "closeIcon",
			type: "ReactNode",
			default: "<Icon name=\"xmark\" />",
			description:
				"Override the dismiss-button glyph. The default already follows the injected icon set.",
		},
		{
			name: "dismissLabel",
			type: "string",
			default: "\"Dismiss\"",
			description: "Accessible name of every toast's dismiss button. Translate it here; ToastClose takes the same prop when composing by hand.",
		},
		{
			name: "useToast / useToastManager",
			type: "() => { toasts, add, close, update, promise }",
			default: "—",
			description:
				"Manager hook for use inside components. add({ title, description, timeout?, type?, priority?, actionProps? }) returns the new toast id and applies the same timeout defaults as toast.* — an error or loading toast stays until dismissed, and an actionProps toast at least ten seconds, unless you pass a timeout. close(id), update(id, opts), and promise(p, opts) round out the API, with the same default: an update that turns a toast into an error, and a promise that settles into one, persist, and an update or a success with actionProps takes the longer time, unless that update or outcome names a timeout.",
		},
		{
			name: "toast",
			type: "(message, options?) => string  &  { success, error, warning, info, message, loading, promise, dismiss, update, add, custom }",
			default: "—",
			description:
				"Imperative singleton callable OUTSIDE React (event handlers, utilities, non-React code) — the Sonner-shaped surface that makes migrating a lib/toast wrapper a near drop-in. Requires a mounted <ToastProvider> (it binds the shared manager). Each call returns the toast id; toast.dismiss(id?) closes one or all; toast.promise(p, { loading, success, error }) and toast.update(id, opts) handle async + in-place updates; a settled error, and an update into an error, persist like toast.error unless they name a timeout.",
		},
		{
			name: "type (toast option)",
			type: '"success" | "error" | "warning" | "info" | "loading"',
			default: "—",
			description:
				"Set by the toast.* helpers. Drives a leading status glyph from the shared tone list, the same one Note and InlineStatus use (success→success, error→destructive, warning→warning, info→info), which blooms in as the toast lands; loading shows a spinner, and the glyph blooms in its place when the toast settles. Both loading and error persist until updated or dismissed unless the call supplies a timeout.",
		},
	],
	subcomponents: [
		{
			name: "ToastRoot",
			type: "Base UI Toast.Root props + className (requires the `toast` object)",
			description:
				"A single toast surface. Animates enter/leave via data-[starting-style]/data-[ending-style]; swipe-to-dismiss is wired by Base UI.",
		},
		{
			name: "ToastContent",
			type: "Base UI Toast.Content props + className",
			description:
				"The toast's contents as one row. In a stacked viewport it fades on the cards behind the front one and returns when the stack fans out. Wrap a hand-composed toast's parts in it so a stacked viewport can hide them.",
		},
		{
			name: "ToastTitle",
			type: "Base UI Toast.Title props + className",
			description:
				"The toast headline (text-title-sm). Auto-associated as the toast's accessible name.",
		},
		{
			name: "ToastDescription",
			type: "Base UI Toast.Description props + className",
			description:
				"Supporting body copy beneath the title (text-body-sm, muted). Auto-associated as the toast's accessible description.",
		},
		{
			name: "ToastClose",
			type: "Base UI Toast.Close props + className",
			description:
				"Dismiss button. Base UI handles the close and leave animation; labelled \"Dismiss\" by default (dismissLabel). Its 24px glyph box keeps a 44px target under a coarse pointer.",
		},
		{
			name: "ToastAction",
			type: "Base UI Toast.Action props + className",
			description:
				"Inline action button (e.g. Undo). The imperative path renders one on every toast and Base UI sources its label and handler from that toast's `actionProps`, rendering nothing when there are none — so `toast(msg, { actionProps })` is all an action needs. Reach for the component directly only when composing a toast by hand; compose with render={<Button … />}.",
		},
	],
	tokensUsed: [
		"popover",
		"popover-foreground",
		"border",
		"muted-foreground",
		"accent",
		"accent-foreground",
		"secondary",
		"secondary-foreground",
		"ring",
		"success",
		"tone-warning",
		"tone-info",
		"destructive",
	],
	motion: [
		{
			slot: "arrival",
			recipe: "motion-slide-left",
			part: "ToastRoot",
			why: "A toast interrupts without being asked, so where it came from is the reader's first question. Sliding in from the viewport edge answers it and marks the toast as belonging to the edge rather than to whatever it happens to cover.",
		},
		{
			slot: "response",
			recipe: "motion-interactive",
			part: "ToastAction",
			why: "Toasts are on a timer, so the action has to look actionable at a glance — there is no time to hunt for the hit target.",
		},
		{
			slot: "transition",
			recipe: "motion-slide-left",
			part: "ToastRoot",
			why: "Leaving the same way it entered keeps the stack legible when several dismiss at once; toasts that fade in place leave the remaining ones jumping to fill gaps with no visible cause.",
		},
		{
			slot: "transition",
			recipe: "custom",
			part: "ToastRoot (stacked)",
			why: "A stacked toast arrives from the anchored edge in front of the others, which step back and shrink to make room; hovering fans the deck out into the list. Moving every card, rather than snapping them, shows that the new one went on top and the old ones are still there.",
		},
		{
			slot: "response",
			recipe: "motion-bloom",
			part: "Status glyph",
			why: "The glyph is what says how it went, so it lands as its own beat: it blooms in 120ms after the card, and blooms again in the spinner's place when a loading toast settles. A 16px glyph needs that amplitude to read as an answer; the card itself only slides.",
		},
		{
			slot: "activity",
			recipe: "none",
			part: "ToastRoot",
			why: "A toast reports a result that has already happened. Anything still in flight belongs in the surface that started it, where the reader is still looking.",
		},
	],
	a11y: [
		"Base UI announces toasts through an ARIA live region — `low` priority is polite, `high` is assertive.",
		"Auto-dismiss timers pause on hover/focus and while the window is hidden.",
		"ToastClose is keyboard-focusable and labelled; Esc dismisses the focused toast.",
		"ToastClose draws a 24px box (21px against the desktop root) and carries a 24x24+ POINTER TARGET behind it, per WCAG 2.5.8 — the glyph stays quiet because a dismiss control should not be the loudest thing in a toast. Base UI keeps the button out of the accessibility tree until the toast is focused; the toast itself is the announced element.",
		"An action does NOT dismiss its toast — Base UI leaves that to the handler, so an action that opens a confirmation keeps the toast it is confirming. Call `toast.dismiss(id)` yourself when the action should close it.",
		"Animate enter/leave via data-[starting-style]/data-[ending-style] rather than mount/unmount flips.",
	],
	examples: [
		{
			label: "Imperative (from anywhere)",
			code: 'toast.success("Saved", { description: "Your post is live." })',
		},
		{
			label: "Promise (loading → success / error)",
			code: 'toast.promise(publish(), { loading: "Publishing…", success: "Published", error: "Could not publish. Check your connection and try again." })',
		},
		{
			label: "Persistent loading, updated in place",
			code: 'const id = toast.loading("Uploading report…"); /* later */ toast.update(id, { title: "Uploaded", type: "success", timeout: 4000 })',
		},
		{
			label: "Custom toast markup (composed parts)",
			code: 'const { toasts } = useToast()\n<ToastViewport>{toasts.map((t) => (<ToastRoot key={t.id} toast={t}><div className="flex min-w-0 flex-col gap-1"><ToastTitle>{t.title}</ToastTitle><ToastDescription>{t.description}</ToastDescription></div><ToastClose><Icon name="xmark" /></ToastClose></ToastRoot>))}</ToastViewport>',
		},
		{
			label: "Undo action",
			code: 'toast.message("Post archived", { actionProps: { children: "Undo", onClick: () => restorePost() } })',
		},
		{
			label: "Stacked",
			code: '<ToastProvider stacked position="bottom-right">{children}</ToastProvider>',
		},
		{
			label: "Provider with app chrome",
			code: '<ToastProvider position="bottom-right" limit={3}><AppShell><Region max="feed"><Button onClick={() => toast.success("Saved")}>Save</Button></Region></AppShell></ToastProvider>',
		},
	],

}
