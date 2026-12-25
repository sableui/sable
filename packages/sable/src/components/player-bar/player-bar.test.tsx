import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { fireEvent, renderWithProviders, screen, within } from "../../test/render"
import { MediaScrubber } from "../media-scrubber"
import { PlayerBar } from "./player-bar"
import { type PlayerRepeat, PlayerTransport } from "./player-transport"
import { useMediaKeys, type MediaKeysOptions } from "./use-media-keys"
import { VolumeControl } from "./volume-control"

describe("PlayerBar", () => {
	it("is a named landmark holding its parts in reading order", async () => {
		const { container } = renderWithProviders(
			<PlayerBar
				title="Low tide"
				subtitle="Juno Avery"
				artwork={<span>cover</span>}
				action={<button type="button">Save</button>}
				transport={<PlayerTransport playing onNext={() => {}} />}
				scrubber={<MediaScrubber position={10} duration={200} />}
				trailing={<VolumeControl />}
			/>,
		)
		const bar = screen.getByRole("region", { name: "Player" })
		expect(bar).toHaveClass("@container/player")
		expect(within(bar).getByText("Low tide")).toHaveAttribute("title", "Low tide")
		const order = ["Save", "Pause", "Next", "Mute"].map((name) => screen.getByRole("button", { name }))
		for (let i = 1; i < order.length; i++) {
			expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		}
		expect((await axe(container)).violations).toEqual([])
	})

	it("says so when nothing is loaded", () => {
		renderWithProviders(<PlayerBar subtitle="left over" />)
		expect(screen.getByText("Nothing playing")).toBeInTheDocument()
		expect(screen.queryByText("left over")).toBeNull()
	})
})

describe("PlayerTransport", () => {
	it("shows a control for each handler, and reports the next state", async () => {
		const onPlayingChange = vi.fn()
		const onShuffleChange = vi.fn()
		const { rerender } = renderWithProviders(<PlayerTransport playing={false} onPlayingChange={onPlayingChange} />)
		expect(screen.getAllByRole("button")).toHaveLength(1)
		await userEvent.click(screen.getByRole("button", { name: "Play" }))
		expect(onPlayingChange).toHaveBeenCalledWith(true)
		rerender(<PlayerTransport playing onPlayingChange={onPlayingChange} shuffle onShuffleChange={onShuffleChange} />)
		await userEvent.click(screen.getByRole("button", { name: "Pause" }))
		expect(onPlayingChange).toHaveBeenLastCalledWith(false)
		const shuffle = screen.getByRole("button", { name: "Shuffle" })
		expect(shuffle).toHaveAttribute("aria-pressed", "true")
		await userEvent.click(shuffle)
		expect(onShuffleChange).toHaveBeenCalledWith(false)
	})

	it("steps repeat through off, all and one", async () => {
		function Repeat() {
			const [repeat, setRepeat] = useState<PlayerRepeat>("off")
			return <PlayerTransport playing repeat={repeat} onRepeatChange={setRepeat} />
		}
		renderWithProviders(<Repeat />)
		const button = () => screen.getByRole("button", { name: /Repeat/ })
		expect(button()).toHaveAttribute("aria-pressed", "false")
		await userEvent.click(button())
		expect(button()).toHaveAccessibleName("Repeat")
		expect(button()).toHaveAttribute("aria-pressed", "true")
		await userEvent.click(button())
		expect(button()).toHaveAccessibleName("Repeat one")
		await userEvent.click(button())
		expect(button()).toHaveAttribute("aria-pressed", "false")
	})
})

describe("VolumeControl", () => {
	const slider = () => screen.getByRole("slider", { name: "Volume" })

	it("mutes without losing the volume", async () => {
		const onValueChange = vi.fn()
		renderWithProviders(<VolumeControl defaultValue={0.6} onValueChange={onValueChange} />)
		expect(slider()).toHaveAttribute("aria-valuetext", "60%")
		await userEvent.click(screen.getByRole("button", { name: "Mute" }))
		expect(slider()).toHaveAttribute("aria-valuetext", "Muted")
		await userEvent.click(screen.getByRole("button", { name: "Unmute" }))
		expect(slider()).toHaveAttribute("aria-valuetext", "60%")
		expect(onValueChange).not.toHaveBeenCalled()
	})

	it.each([
		["ArrowUp", "61%"],
		["PageUp", "70%"],
		["End", "100%"],
	])("unmutes on %s and steps from the kept volume", (key, volume) => {
		const onValueChange = vi.fn()
		const onMutedChange = vi.fn()
		renderWithProviders(<VolumeControl defaultValue={0.6} defaultMuted onValueChange={onValueChange} onMutedChange={onMutedChange} />)
		fireEvent.keyDown(slider(), { key })
		expect(onMutedChange).toHaveBeenCalledExactlyOnceWith(false)
		expect(onValueChange).toHaveBeenCalledExactlyOnceWith(Number.parseInt(volume) / 100)
		expect(slider()).toHaveAttribute("aria-valuetext", volume)
	})

	it.each(["ArrowDown", "PageDown", "Home"])("stays muted on %s, and keeps the volume", async (key) => {
		const onValueChange = vi.fn()
		renderWithProviders(<VolumeControl defaultValue={0.6} defaultMuted onValueChange={onValueChange} />)
		fireEvent.keyDown(slider(), { key })
		expect(slider()).toHaveAttribute("aria-valuetext", "Muted")
		expect(onValueChange).not.toHaveBeenCalled()
		await userEvent.click(screen.getByRole("button", { name: "Unmute" }))
		expect(slider()).toHaveAttribute("aria-valuetext", "60%")
	})

	it("unmutes at a value that was picked, not stepped to", () => {
		renderWithProviders(<VolumeControl defaultValue={0.6} defaultMuted />)
		fireEvent.change(slider(), { target: { value: "25" } })
		expect(slider()).toHaveAttribute("aria-valuetext", "25%")
	})

	it("goes back to the last volume heard from zero", async () => {
		renderWithProviders(<VolumeControl defaultValue={0.6} />)
		fireEvent.keyDown(slider(), { key: "Home" })
		await userEvent.click(screen.getByRole("button", { name: "Unmute" }))
		expect(slider()).toHaveAttribute("aria-valuetext", "60%")
	})
})

describe("useMediaKeys", () => {
	afterEach(() => vi.unstubAllGlobals())

	it("registers only the handlers it is given, calls the latest, and cleans up", () => {
		const actions = new Map<string, ((details: object) => void) | null>()
		const session = {
			metadata: null as unknown,
			playbackState: "none",
			setActionHandler: (action: string, handler: ((details: object) => void) | null) => actions.set(action, handler),
		}
		vi.stubGlobal("MediaMetadata", class { constructor(public init: object) {} })
		Object.defineProperty(navigator, "mediaSession", { value: session, configurable: true })
		const Keys = (props: MediaKeysOptions) => {
			useMediaKeys(props)
			return null
		}
		const first = vi.fn()
		const second = vi.fn()
		const onSeekBy = vi.fn()
		const track = { title: "Low tide" }
		const { rerender, unmount } = renderWithProviders(<Keys playing track={track} onNext={first} onSeekBy={onSeekBy} />)
		expect([...actions.keys()]).toEqual(["nexttrack", "seekbackward", "seekforward"])
		expect(session.playbackState).toBe("playing")
		expect(session.metadata).not.toBeNull()
		rerender(<Keys playing track={track} onNext={second} onSeekBy={onSeekBy} />)
		actions.get("nexttrack")?.({})
		expect(first).not.toHaveBeenCalled()
		expect(second).toHaveBeenCalledOnce()
		actions.get("seekbackward")?.({ seekOffset: 15 })
		expect(onSeekBy).toHaveBeenCalledWith(-15)
		unmount()
		expect(actions.get("nexttrack")).toBeNull()
		expect(session.metadata).toBeNull()
		Reflect.deleteProperty(navigator, "mediaSession")
	})
})
