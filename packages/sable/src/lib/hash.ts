/**
 * FNV-1a: a string as an unsigned 32-bit number, the same on every render and
 * machine. It picks a colour or a composition for a name; it is no checksum.
 */
export function fnv1a(text: string): number {
	let hash = 0x811c9dc5
	for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
	return hash >>> 0
}
