import { useEffect, useState } from "react"

export type Track = { id: string; title: string; artist: string; album: string; duration: number }

/** Invented music, with covers seeded by album. */
export const TRACKS: Track[] = [
	{ id: "t1", title: "Low tide, high noon", artist: "Juno Avery", album: "Salt Line", duration: 220 },
	{ id: "t2", title: "Harbor lights", artist: "Juno Avery", album: "Salt Line", duration: 198 },
	{ id: "t3", title: "Every window on the north side of the street", artist: "The Paper Moons", album: "Night Ferry", duration: 264 },
	{ id: "t4", title: "Undertow", artist: "Marlowe Finch", album: "Small Weather", duration: 187 },
	{ id: "t5", title: "Kite season", artist: "Odile Rowe", album: "Kite Season", duration: 241 },
	{ id: "t6", title: "Ferry, 11:40", artist: "The Paper Moons", album: "Night Ferry", duration: 312 },
	{ id: "t7", title: "Glasshouse", artist: "Marlowe Finch", album: "Small Weather", duration: 176 },
	{ id: "t8", title: "Slow parade", artist: "Odile Rowe", album: "Kite Season", duration: 205 },
]

export const byId = (id: string) => TRACKS.find((track) => track.id === id) ?? TRACKS[0]

export const summarise = (tracks: Track[]) =>
	tracks.length
		? `${tracks.length} ${tracks.length === 1 ? "song" : "songs"}, ${Math.round(tracks.reduce((sum, track) => sum + track.duration, 0) / 60)} min`
		: undefined

/** A clock standing in for an audio element. */
export function useFakePlayer(first = "t1") {
	const [id, setId] = useState(first)
	const [playing, setPlaying] = useState(false)
	const [position, setPosition] = useState(84)
	const track = byId(id)
	useEffect(() => {
		if (!playing) return
		const timer = window.setInterval(() => setPosition((at) => Math.min(track.duration, at + 1)), 1000)
		return () => window.clearInterval(timer)
	}, [playing, track.duration])
	const play = (next: string) => {
		if (next === id) return setPlaying(!playing)
		setId(next)
		setPosition(0)
		setPlaying(true)
	}
	const skip = (by: number) => {
		const at = TRACKS.findIndex((item) => item.id === id)
		setId(TRACKS[(at + by + TRACKS.length) % TRACKS.length].id)
		setPosition(0)
	}
	return { track, playing, setPlaying, position, setPosition, play, skip }
}
