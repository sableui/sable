import type { Foundation } from "./types"

// Topic examples live in their own foundations. Only checks specific to a
// component or adapter live here. The registry adds the complete lookup list.
const guardrails: Foundation = {
	slug: "guardrails",
	title: "Guardrails",
	summary: "Look up a lint rule and find the example in its topic.",
	headline: "Index of app checks and component examples",
	vocabularies: [],
	rules: [
		{
			rule: "Run `pnpm exec sable-lint` from your app.",
			why: "It scans src and root HTML files by default. Pass files or directories to choose another scope. Use `pnpm exec sable-lint --rules` to see the checks in your installed version.",
		},
		{
			rule: "Check the rendered interface too.",
			why: "Source checks can miss values supplied at runtime. Test keyboard access, accessible names, zoom and reduced motion in the browser.",
		},
	],
	noGos: [
		{
			never: "Suppress a check without a reason.",
			instead: "Document an exception on the preceding line with `// design-lint-disable-next-line <rule-id> -- <reason>`.",
			why: "The linter rejects a missing reason.",
		},
	],
	details: [
		{
			lintId: "manual-button-spinner",
			title: "Use the button’s loading state",
			why: "A spinner alone leaves the action enabled. The loading prop sets aria-busy and prevents another activation. Supply loadingLabel in both states to keep the width steady.",
			before: '<Button onClick={save}>\n  {saving && <Spinner />} Save\n</Button>',
			after: '<Button onClick={save} loading={saving}\n  loadingLabel="Saving">Save</Button>',
		},
		{
			lintId: "hand-rolled-control",
			title: "Use the control with built-in behavior",
			why: "Switch already handles keyboard input, focus and checked state. Setting a role alone leaves that work to the app.",
			before: "<button role=\"switch\" aria-checked={on}\n  onClick={() => setOn(!on)}>Alerts</button>",
			after: "<Field label=\"Alerts\">\n  <Switch checked={on} onCheckedChange={setOn} />\n</Field>",
		},
		{
			lintId: "lookalike-control",
			title: "Use Button for a link styled as an action",
			why: "A link with a button fill can miss the control’s focus and sizing rules. The render prop keeps the link destination and the button styling.",
			before: "<a href=\"/plans\" className=\"bg-primary\">\n  View plans\n</a>",
			after: "<Button render={<a href=\"/plans\" />}>\n  View plans\n</Button>",
		},
		{
			lintId: "destructive-item-ink",
			title: "Mark destructive menu actions with a variant",
			why: "The destructive variant keeps the text and highlighted row legible when the pointer or keyboard moves over the action.",
			before: "<MenuItem className=\"text-destructive\">\n  Delete\n</MenuItem>",
			after: "<MenuItem variant=\"destructive\">\n  Delete\n</MenuItem>",
		},
		{
			lintId: "native-ui-import",
			title: "Use Sable’s iOS adapter",
			why: "The adapter supplies navigation and system controls for iOS prototypes. Use the regular Sable library for the rest of the screen.",
			before: "import { Navbar } from \"konsta/react\"",
			after: "import { IosNavbar } from \"@sableui/react/ios\"",
		},
	],
	related: ["auditing-an-app"],
} satisfies Foundation

export default guardrails
