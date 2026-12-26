import {
	AlertDialog,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
	AspectBox,
	Button,
	Carousel,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	dialogMeta,
	DialogTitle,
	DialogTrigger,
	Field,
	Icon,
	MediaImage,
	Textarea,
} from "@sableui/react"
import { useState } from "react"
import {
	ComponentPlayground,
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const PHOTOS = [
	{ src: "/media/photos/ridge-first-light.jpg", alt: "First light on a mountain ridge" },
	{ src: "https://images.unsplash.com/photo-1526779259212-939e64788e3c?w=1200&q=70", alt: "A person on the rocks at dusk, facing the sea" },
	{ src: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=70", alt: "Old computers in pink and blue light" },
]

/**
 * Opened from a plain Button through controlled `open` — no DialogTrigger — so
 * the page shows both behaviours a trigger-less dialog needs: focus comes back
 * to the button on close, and `keepMounted` keeps the draft.
 */
function DraftDialog() {
	const [open, setOpen] = useState(false)
	return (
		<>
			<Button variant="secondary" iconStart={<Icon name="edit" />} onClick={() => setOpen(true)}>
				New message
			</Button>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent keepMounted showCloseButton>
					<DialogHeader>
						<DialogTitle>New message</DialogTitle>
						<DialogDescription>Close it any time. Your draft is here when you come back.</DialogDescription>
					</DialogHeader>
					<Field label="Message">
						<Textarea rows={4} />
					</Field>
					<DialogFooter>
						<DialogClose render={<Button variant="secondary">Close</Button>} />
						<Button onClick={() => setOpen(false)}>Send</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	)
}

export function DialogPage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Dialog" lede={ledeFor(dialogMeta)} />

			<ComponentPlayground meta={dialogMeta} />

			<Section title="Basic">
				<Example>
					<Dialog>
						<DialogTrigger render={<Button>Open dialog</Button>} />
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Upgrade to Team</DialogTitle>
								<DialogDescription>
									Up to 10 seats, billed monthly per seat.
								</DialogDescription>
							</DialogHeader>
							<p className="text-body-md text-muted-foreground">
								Upgrading starts a new billing period today.
							</p>
							<DialogFooter>
								<DialogClose render={<Button variant="secondary">Cancel</Button>} />
								<DialogClose render={<Button>Upgrade</Button>} />
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</Example>
			</Section>

			<Section
				title="Keeping a draft"
				description="Set keepMounted to keep a half-written form when the dialog closes: type something, press Esc, and open it again. Focus returns to the button that opened it."
			>
				<Example
					code={`const [open, setOpen] = useState(false)

<Button variant="secondary" onClick={() => setOpen(true)}>New message</Button>
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent keepMounted showCloseButton>
    <DialogHeader>
      <DialogTitle>New message</DialogTitle>
      <DialogDescription>Close it any time. Your draft is here when you come back.</DialogDescription>
    </DialogHeader>
    <Field label="Message"><Textarea rows={4} /></Field>
    <DialogFooter>
      <DialogClose render={<Button variant="secondary">Close</Button>} />
      <Button onClick={() => setOpen(false)}>Send</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
				>
					<DraftDialog />
				</Example>
			</Section>

			<Section
				title="Destructive confirm"
				description="An alert dialog ignores clicks outside, so the answer has to be given. For a pending state or type to confirm, use Destructive Action Modal."
			>
				<Example>
					<AlertDialog>
						<AlertDialogTrigger
							render={<Button variant="destructive">Delete post</Button>}
						/>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Delete this post?</AlertDialogTitle>
								<AlertDialogDescription>This is permanent.</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogClose render={<Button variant="secondary">Cancel</Button>} />
								<AlertDialogClose
									render={<Button variant="destructive">Delete post</Button>}
								/>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</Example>
			</Section>

			<Section
				title="Fullscreen"
				description="For media. Fills the screen over a dark backdrop, with a close button in the corner."
			>
				<Example>
					<Dialog>
						<DialogTrigger
							render={
								<Button variant="secondary" iconStart={<Icon name="expand" />}>
									View full size
								</Button>
							}
						/>
						<DialogContent size="fullscreen" aria-label={PHOTOS[0].alt}>
							<AspectBox ratio={3 / 2} className="w-full max-w-4xl rounded-lg">
								<MediaImage src={PHOTOS[0].src} alt={PHOTOS[0].alt} />
							</AspectBox>
						</DialogContent>
					</Dialog>
				</Example>
			</Section>

			<Section
				title="Fullscreen gallery"
				description="Put a carousel inside to flip through several images without leaving the viewer."
			>
				<Example>
					<Dialog>
						<DialogTrigger render={<Button>Open gallery</Button>} />
						<DialogContent size="fullscreen" aria-label="Gallery">
							<Carousel
								loop
								dots
								counter
								label="Gallery"
								className="w-full max-w-4xl px-8"
							>
								{PHOTOS.map((photo) => (
									<AspectBox key={photo.src} ratio={16 / 9} className="rounded-lg">
										<MediaImage src={photo.src} alt={photo.alt} />
									</AspectBox>
								))}
							</Carousel>
						</DialogContent>
					</Dialog>
				</Example>
			</Section>

			<MetaFooter meta={dialogMeta} />
		</>
	)
}
