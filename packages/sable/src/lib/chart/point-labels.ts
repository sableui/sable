import { approxTextWidth } from "./format"
import type { Point } from "./geometry"

interface Box {
	x0: number
	x1: number
	y0: number
	y1: number
}

/** A caption's ink above and below its baseline, in px. */
const ASCENT = 9
const DESCENT = 3
/** Baselines that clear an 8px dot and its ring, above the point and below it. */
const ABOVE = -12
const BELOW = 20

/** Whether the segment passes through the box (Liang-Barsky). */
function crosses([ax, ay]: Point, [bx, by]: Point, box: Box): boolean {
	let from = 0
	let to = 1
	for (const [p, q] of [
		[ax - bx, ax - box.x0],
		[bx - ax, box.x1 - ax],
		[ay - by, ay - box.y0],
		[by - ay, box.y1 - ay],
	]) {
		if (p === 0) {
			if (q < 0) return false
			continue
		}
		const t = q / p
		if (p < 0) from = Math.max(from, t)
		else to = Math.min(to, t)
		if (from > to) return false
	}
	return true
}

const overlap = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

/**
 * Where each point's value goes: `[x, baseline]`, centered text. Above the
 * point, unless a line runs through that spot, as it does over a dip or on a
 * steep slope; then below it, then to the side the line leaves open. With every
 * spot crossed it takes the least crowded one. Labels stay inside the plot's
 * width, and `taken` carries the placed ones from series to series.
 */
export function placePointLabels({ points, texts, lines, taken, width }: { points: (Point | null)[]; texts: string[]; lines: Point[][]; taken: Box[]; width: number }): (Point | null)[] {
	return points.map((point, i) => {
		if (!point) return null
		const [x, y] = point
		const w = approxTextWidth(texts[i])
		const half = w / 2
		const inside = (cx: number) => Math.max(half, Math.min(width - half, cx))
		let best: { at: Point; box: Box; cost: number } | null = null
		for (const [dx, dy] of [
			[0, ABOVE],
			[0, BELOW],
			[-half, ABOVE],
			[half, ABOVE],
			[-half, BELOW],
			[half, BELOW],
		]) {
			const at: Point = [inside(x + dx), y + dy]
			const box = { x0: at[0] - half, x1: at[0] + half, y0: at[1] - ASCENT, y1: at[1] + DESCENT }
			let cost = 0
			for (const line of lines) for (let s = 1; s < line.length; s++) if (crosses(line[s - 1], line[s], box)) cost++
			for (const other of taken) if (overlap(box, other)) cost += 2
			if (!best || cost < best.cost) best = { at, box, cost }
			if (cost === 0) break
		}
		if (!best) return null
		taken.push(best.box)
		return best.at
	})
}
