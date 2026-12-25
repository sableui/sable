import { expect, it } from "vitest"
import { fnv1a } from "./hash"

// Avatar's auto tone and GradientArt's seed are read from this number, so a
// different one recolours every app's avatars and covers.
it.each([
	["", 2166136261],
	["N", 3406561745],
	["Northwind", 1505307018],
	["Blue Bottle", 4283621211],
	["Whole Foods", 943389113],
	["Åsa Øst", 2763320311],
	["東京", 103227088],
	["🎧 mix", 3946143026],
])("hashes %j to the number it always has", (text, hash) => {
	expect(fnv1a(text)).toBe(hash)
})
