import { Icon } from "../icon"

/**
 * The play and pause of a transport button, stacked so one turns into the other
 * in place; with motion off the change is instant. Button sizes it.
 */
export function PlayPauseGlyph({ playing }: { playing: boolean }) {
	return (
		<span className="motion-icon-swap">
			<span aria-hidden={playing} className="inline-flex">
				<Icon name="play" variant="solid" />
			</span>
			<span aria-hidden={!playing} className="inline-flex">
				<Icon name="pause" variant="solid" />
			</span>
		</span>
	)
}
