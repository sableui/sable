import { Video, videoMeta } from "@sableui/react"
import { useState } from "react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

const CLIP = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"

const POSTER =
	"https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=960&h=540&fit=crop"

export function VideoPage() {
	const [src, setSrc] = useState<string>()
	return (
		<>
			<PageHeader eyebrow="Components" title="Video" lede={ledeFor(videoMeta)} />

			<Section title="Basic" description="The poster shows until playback starts.">
				<Example>
					<Video
						className="w-full max-w-md"
						poster={POSTER}
						src={CLIP}
					/>
				</Example>
			</Section>

			<Section
				title="Placeholder"
				description="Before a video is set, onRequestPlay loads the clip when play is pressed."
			>
				<Example>
					<Video
						className="w-full max-w-md"
						poster={POSTER}
						src={src}
						autoPlay={src !== undefined}
						onRequestPlay={() => setSrc(CLIP)}
					/>
				</Example>
			</Section>

			<MetaFooter meta={videoMeta} />
		</>
	)
}
