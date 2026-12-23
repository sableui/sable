"use client"

import { useEffect, useRef } from "react"
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect"

export interface MediaKeysOptions {
	/** What the operating system shows beside its own controls. */
	track?: { title: string; artist?: string; album?: string; artwork?: string } | null
	playing?: boolean
	onPlay?: () => void
	onPause?: () => void
	onPrevious?: () => void
	onNext?: () => void
	/** To this second, from the scrubber on a lock screen. */
	onSeek?: (seconds: number) => void
	/** By this many seconds, back when negative, from a headset or a remote. */
	onSeekBy?: (seconds: number) => void
}

/** Skip length when the device names none. */
const SKIP_SECONDS = 10

/**
 * The keyboard's media keys, a headset's button and the lock screen, wired to
 * the handlers a PlayerBar already has (the Media Session API). Call it once,
 * where playback lives. Handlers left out are left to the browser. Browsers
 * send these only while the page has an audio or video element playing.
 *
 *   useMediaKeys({ track, playing, onPlay: play, onPause: pause, onNext: next, onPrevious: previous })
 */
export function useMediaKeys(options: MediaKeysOptions) {
	const latest = useRef(options)
	useIsomorphicLayoutEffect(() => {
		latest.current = options
	})

	const { track, playing } = options
	const { title, artist, album, artwork } = track ?? {}
	useEffect(() => {
		const session = typeof navigator === "undefined" ? undefined : navigator.mediaSession
		if (!session || typeof MediaMetadata === "undefined" || title === undefined) return
		session.metadata = new MediaMetadata({ title, artist, album, artwork: artwork ? [{ src: artwork }] : [] })
		return () => {
			session.metadata = null
		}
	}, [title, artist, album, artwork])

	useEffect(() => {
		const session = typeof navigator === "undefined" ? undefined : navigator.mediaSession
		if (!session || playing === undefined) return
		session.playbackState = playing ? "playing" : "paused"
		return () => {
			session.playbackState = "none"
		}
	}, [playing])

	// Registering an action also shows its button on a lock screen, so only the
	// handlers the app has are registered.
	const has = [
		options.onPlay,
		options.onPause,
		options.onPrevious,
		options.onNext,
		options.onSeek,
		options.onSeekBy,
	].map((handler) => (handler ? "1" : "0")).join("")
	useEffect(() => {
		const session = typeof navigator === "undefined" ? undefined : navigator.mediaSession
		if (!session) return
		const [play, pause, previous, next, seek, seekBy] = [...has].map((flag) => flag === "1")
		const actions: [MediaSessionAction, boolean, MediaSessionActionHandler][] = [
			["play", play, () => latest.current.onPlay?.()],
			["pause", pause, () => latest.current.onPause?.()],
			["previoustrack", previous, () => latest.current.onPrevious?.()],
			["nexttrack", next, () => latest.current.onNext?.()],
			["seekto", seek, ({ seekTime }) => seekTime !== undefined && latest.current.onSeek?.(seekTime)],
			["seekbackward", seekBy, ({ seekOffset }) => latest.current.onSeekBy?.(-(seekOffset ?? SKIP_SECONDS))],
			["seekforward", seekBy, ({ seekOffset }) => latest.current.onSeekBy?.(seekOffset ?? SKIP_SECONDS)],
		]
		const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
			// An action the browser does not know throws.
			try {
				session.setActionHandler(action, handler)
			} catch {}
		}
		const wired = actions.filter(([, wanted]) => wanted)
		for (const [action, , handler] of wired) set(action, handler)
		return () => {
			for (const [action] of wired) set(action, null)
		}
	}, [has])
}
