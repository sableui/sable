import { Field, Input, inputMeta } from "@sableui/react"
import { type ComponentProps } from "react"
import { as, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: inputMeta,
	only: ["size", "disabled", "aria-invalid"],
	snippet: values => {
		const attrs = ['type="email"', 'placeholder="you@example.com"']
		if (values.size && values.size !== "md") attrs.push('size="' + values.size + '"')
		if (values.disabled) attrs.push("disabled")
		if (values["aria-invalid"]) attrs.push("aria-invalid")
		return '<Field label="Email">\n  <Input ' + attrs.join(" ") + ' />\n</Field>'
	},
	render: (values) => (
		<Field label="Email" className="w-full max-w-xs">
			<Input
				{...as<ComponentProps<typeof Input>>(values)}
				type="email"
				placeholder="you@example.com"
			/>
		</Field>
	),
}

export default entry
