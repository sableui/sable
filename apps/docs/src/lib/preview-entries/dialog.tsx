import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, dialogMeta, DialogTitle, DialogTrigger } from "@sableui/react"
import { attrs, type PreviewEntry } from "../preview-kit"

const entry: PreviewEntry = {
	meta: dialogMeta,
	only: ["size"],
	render: (values) => (
		<Dialog>
			<DialogTrigger render={<Button variant="secondary">Duplicate project</Button>} />
			<DialogContent size={values.size as "default" | "fullscreen"}>
				<DialogHeader>
					<DialogTitle>Duplicate Harbor rebrand?</DialogTitle>
					<DialogDescription>The copy keeps the files and tasks. It starts with no members.</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose render={<Button variant="secondary">Cancel</Button>} />
					<DialogClose render={<Button>Duplicate</Button>} />
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
	snippet: (values) => `<Dialog>
	<DialogTrigger render={<Button variant="secondary">Duplicate project</Button>} />
	<DialogContent${attrs(dialogMeta, values, ["size"])}>
		<DialogHeader>
			<DialogTitle>Duplicate Harbor rebrand?</DialogTitle>
			<DialogDescription>The copy keeps the files and tasks. It starts with no members.</DialogDescription>
		</DialogHeader>
		<DialogFooter>
			<DialogClose render={<Button variant="secondary">Cancel</Button>} />
			<DialogClose render={<Button>Duplicate</Button>} />
		</DialogFooter>
	</DialogContent>
</Dialog>`,
}

export default entry
