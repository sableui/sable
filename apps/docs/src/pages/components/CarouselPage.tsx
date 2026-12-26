import { AspectBox, Carousel, carouselMeta, MediaImage, MediaTile } from "@sableui/react"
import {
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

/** Some have a photo; MediaImage paints the rest from their title. */
const PLACES = [
	{ title: "Ridge walk", detail: "4 hours", src: PHOTOS[0].src },
	{ title: "Harbor swim", detail: "1 hour" },
	{ title: "Point lookout", detail: "2 hours", src: PHOTOS[1].src },
	{ title: "Old mill loop", detail: "3 hours" },
	{ title: "Arcade night", detail: "2 hours", src: PHOTOS[2].src },
	{ title: "Salt marsh trail", detail: "5 hours" },
]

const slides = () =>
	PHOTOS.map((photo) => (
		<AspectBox key={photo.src} ratio={16 / 9} className="rounded-lg">
			<MediaImage src={photo.src} alt={photo.alt} />
		</AspectBox>
	))

export function CarouselPage() {
	return (
		<>
			<PageHeader
				eyebrow="Components"
				title="Carousel"
				lede={ledeFor(carouselMeta)}
			/>

			<Section title="Basic" description="Drag or use the arrows, and the last slide wraps back to the first.">
				<Example className="block">
					<Carousel loop dots counter label="Featured" className="w-full">
						{slides()}
					</Carousel>
				</Example>
			</Section>

			<Section
				title="Multiple per view"
				description="The number of slides follows the carousel's own width, not the window: one below 640px, two from 640px, three from 1024px."
			>
				<Example className="block">
					<Carousel
						slidesToShow={{ base: 1, sm: 2, lg: 3 }}
						gap="calc(var(--spacing) * 4)"
						loop
						label="Walks"
						className="w-full"
					>
						{PLACES.map((place) => (
							<MediaTile key={place.title} aspect="video" title={place.title} subtitle={place.detail} src={place.src} />
						))}
					</Carousel>
				</Example>
			</Section>

			<Section
				title="Autoplay"
				description="Advances on a timer, with a pause button. Hovering also pauses it."
			>
				<Example className="block">
					<Carousel
						loop
						autoplay={4000}
						counter
						dots={false}
						label="Highlights"
						className="w-full"
					>
						{slides()}
					</Carousel>
				</Example>
			</Section>

			<Section title="Subtle motion" description="The slides still travel. The active dot snaps instead of stretching.">
				<Example className="block">
					<Carousel loop motion="subtle" label="Gallery" className="w-full">
						{slides()}
					</Carousel>
				</Example>
			</Section>

			<MetaFooter meta={carouselMeta} />
		</>
	)
}
