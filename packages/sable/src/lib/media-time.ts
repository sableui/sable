/**
 * Seconds as a clock: `m:ss`, or `h:mm:ss` from an hour up. Pass the longest
 * time shown beside it as `reference`, so an elapsed label in a two-hour
 * episode reads `0:04:10` from the start and its width never jumps. A time that
 * is not known yet (NaN before metadata, Infinity for a stream) is `--:--`.
 */
export function formatMediaTime(seconds: number, reference: number = seconds): string {
	if (!Number.isFinite(seconds)) return "--:--"
	const whole = Math.max(0, Math.floor(seconds))
	const hours = Math.floor(whole / 3600)
	const minutes = Math.floor((whole % 3600) / 60)
	const rest = String(whole % 60).padStart(2, "0")
	const long = hours > 0 || (Number.isFinite(reference) && reference >= 3600)
	return long ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`
}

/** Seconds as words, for a screen reader: "3 minutes 40 seconds", where "3:40" is read as a ratio. */
export function speakMediaTime(seconds: number): string {
	const whole = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
	const parts = [
		[Math.floor(whole / 3600), "hour"],
		[Math.floor((whole % 3600) / 60), "minute"],
		[whole % 60, "second"],
	] as const
	const said = parts.filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}${n === 1 ? "" : "s"}`)
	return said.length ? said.join(" ") : "0 seconds"
}
