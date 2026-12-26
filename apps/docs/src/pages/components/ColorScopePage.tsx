import {
	Badge,
	Button,
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
	colorFromArtwork,
	ColorScope,
	colorScopeMeta,
	type ColorScopeStrength,
	Grid,
	Icon,
	MediaImage,
	MediaScrubber,
	Menu,
	MenuContent,
	MenuItem,
	MenuTrigger,
	PlayerTransport,
	Row,
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
	Stack,
	Switch,
	Toggle,
	ToggleGroup,
	TrackList,
	TrackRow,
} from "@sableui/react"
import { useEffect, useState } from "react"
import { Example, ledeFor, MetaFooter, PageHeader, Section } from "../../components/docs-ui"

/** Covers chosen to be difficult, as the `artwork.bgColor` a music API sends beside each one. */
const COVERS = [
	{ album: "Assay", artist: "The Gold Office", note: "Mid red", bgColor: "e0301e" },
	{ album: "White Album Weather", artist: "Mara Okafor", note: "White", bgColor: "ffffff" },
	{ album: "Lights Out", artist: "Sam Rivera", note: "Black", bgColor: "000000" },
	{ album: "Soft Serve", artist: "Juno Avery", note: "Pale pastel", bgColor: "ffd6e0" },
	{ album: "Exit Sign", artist: "Night Bus", note: "Neon", bgColor: "39ff14" },
	{ album: "Pavement", artist: "Lee Park", note: "Mid gray", bgColor: "808080" },
	{ album: "Deep End", artist: "Ada Brooks", note: "Deep blue", bgColor: "1f3a5f" },
]

const STRENGTHS: ColorScopeStrength[] = ["ambient", "tinted", "flood"]
const STRENGTH_LABEL: Record<ColorScopeStrength, string> = { ambient: "Ambient", tinted: "Tinted", flood: "Flood" }
const PHOTO = "/media/photos/ridge-first-light.jpg"

/** The cover is its own flat colour, so the scope can be compared with what it was given. */
function Cover({ color, className }: { color: string; className: string }) {
	return <div aria-hidden className={`rounded-lg shadow-md outline-1 -outline-offset-1 outline-border ${className}`} style={{ backgroundColor: `#${color}` }} />
}

function NowPlaying() {
	const [index, setIndex] = useState(0)
	const [strength, setStrength] = useState<ColorScopeStrength>("flood")
	const [playing, setPlaying] = useState(true)
	const [position, setPosition] = useState(71)
	const cover = COVERS[index]
	const upNext = COVERS[(index + 1) % COVERS.length]
	const skip = (by: number) => setIndex((index + by + COVERS.length) % COVERS.length)
	return (
		<Stack gap={2} className="w-full">
			<Row gap={2} align="center" justify="between" wrap>
				<ToggleGroup value={[strength]} onValueChange={(v: unknown[]) => v[0] && setStrength(v[0] as ColorScopeStrength)} aria-label="Strength">
					{STRENGTHS.map((name) => (
						<Toggle key={name} value={name}>
							{STRENGTH_LABEL[name]}
						</Toggle>
					))}
				</ToggleGroup>
				<span className="text-body-sm text-muted-foreground">
					{cover.note}, #{cover.bgColor}
				</span>
			</Row>
			<ColorScope seed={cover.bgColor} strength={strength} data-demo="now-playing" className="rounded-lg p-6 sm:p-8">
				<Grid cols={{ base: 1, sm: 2 }} gap={4}>
					<Cover color={cover.bgColor} className="aspect-square w-full" />
					<Stack gap={3} justify="center">
						<Stack gap={0.5}>
							<h3 className="text-heading-2">{cover.album}</h3>
							<p className="text-body-md text-muted-foreground">{cover.artist}</p>
						</Stack>
						<MediaScrubber position={position} duration={214} onSeek={setPosition} />
						<PlayerTransport playing={playing} onPlayingChange={setPlaying} onPrevious={() => skip(-1)} onNext={() => skip(1)} />
						<Row gap={1} wrap>
							<Button>Add to library</Button>
							<Menu>
								<MenuTrigger render={<Button variant="secondary">More</Button>} />
								<MenuContent>
									<MenuItem icon={<Icon name="queue" />}>Play next</MenuItem>
									<MenuItem icon={<Icon name="share" />}>Share album</MenuItem>
									<MenuItem variant="destructive">Remove download</MenuItem>
								</MenuContent>
							</Menu>
							<Sheet>
								<SheetTrigger render={<Button variant="outline">Up next</Button>} />
								<SheetContent>
									<SheetTitle>Up next</SheetTitle>
									<p className="text-body-md text-muted-foreground">{upNext.album}, {upNext.artist}</p>
									<Button onClick={() => skip(1)}>Skip</Button>
								</SheetContent>
							</Sheet>
						</Row>
						<Row gap={1} align="center" wrap>
							<Badge tone="success">Lossless</Badge>
							<Badge tone="warning">Expires Friday</Badge>
							<Badge tone="1">Remaster</Badge>
							<Switch defaultChecked aria-label="Autoplay" />
						</Row>
					</Stack>
				</Grid>
			</ColorScope>
		</Stack>
	)
}

const TRACKS = [
	{ id: "1", title: "First Light", artist: "Ada Brooks", duration: 214 },
	{ id: "2", title: "Ridge Line", artist: "Ada Brooks", duration: 187 },
	{ id: "3", title: "Switchback", artist: "Ada Brooks", duration: 243 },
]

function SampledAlbum() {
	const [seed, setSeed] = useState<string | null>(null)
	useEffect(() => {
		let live = true
		colorFromArtwork(PHOTO).then((color) => live && setSeed(color))
		return () => {
			live = false
		}
	}, [])
	return (
		<ColorScope seed={seed} data-demo="sampled" className="w-full rounded-lg p-6">
			<Stack gap={3}>
				<Row gap={3} align="center">
					<MediaImage src={PHOTO} alt="" className="size-28 rounded-md" />
					<Stack gap={0.5}>
						<h3 className="text-heading-3">Ridge, First Light</h3>
						<p className="text-body-md text-muted-foreground">Ada Brooks</p>
					</Stack>
				</Row>
				<TrackList label="Ridge, First Light, tracks">
					{TRACKS.map((track, index) => (
						<TrackRow key={track.id} id={track.id} number={index + 1} title={track.title} subtitle={track.artist} duration={track.duration} onPlay={() => {}} />
					))}
				</TrackList>
			</Stack>
		</ColorScope>
	)
}

const CATEGORIES = [
	{ name: "Field recordings", count: "48 albums", color: "2f6b4f" },
	{ name: "Late night", count: "112 albums", color: "3b2f7a" },
	{ name: "Brass", count: "31 albums", color: "b5651d" },
]

export function ColorScopePage() {
	return (
		<>
			<PageHeader eyebrow="Components" title="Color Scope" lede={ledeFor(colorScopeMeta)} />

			<Section
				title="Now playing"
				description="Skip through the covers. White, black and gray stay themselves. Neon and mid red shift until text reads on them, and the popups take the same colors."
			>
				<Example code={colorScopeMeta.examples[1].code}>
					<NowPlaying />
				</Example>
			</Section>

			<Section
				title="Sampled from the image"
				description="When no API supplies the color, colorFromArtwork reads one from the image. An image on another origin without CORS gives null, and the theme stays."
			>
				<Example
					code={`const [seed, setSeed] = useState<string | null>(null)
useEffect(() => {
	colorFromArtwork(album.cover).then(setSeed)
}, [album.cover])

<ColorScope seed={album.artwork?.bgColor ?? seed} className="rounded-lg p-6">
	<TrackList label={album.title}>
		{album.tracks.map((track, index) => (
			<TrackRow key={track.id} id={track.id} number={index + 1} title={track.title} duration={track.duration} onPlay={() => play(track.id)} />
		))}
	</TrackList>
</ColorScope>`}
				>
					<SampledAlbum />
				</Example>
			</Section>

			<Section
				title="A card per category"
				description='Use strength="tinted" to tell a set apart by color without three loud backgrounds, and mode to keep every card in the same light.'
			>
				<Example code={colorScopeMeta.examples[2].code}>
					<Grid cols={{ base: 1, sm: 3 }} gap={2} className="w-full">
						{CATEGORIES.map((category) => (
							<ColorScope key={category.name} seed={category.color} strength="tinted" mode="light" render={<Card />}>
								<CardHeader>
									<CardTitle>{category.name}</CardTitle>
									<CardDescription>{category.count}</CardDescription>
								</CardHeader>
							</ColorScope>
						))}
					</Grid>
				</Example>
			</Section>

			<MetaFooter meta={colorScopeMeta} />
		</>
	)
}
