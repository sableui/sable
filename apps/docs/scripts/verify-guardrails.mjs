/** Run after docs:build. Serve the built files to Chromium without starting a server. */
import assert from "node:assert/strict"
import { mkdir, readFile, stat } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import puppeteer from "puppeteer"
import { verifyLoading, verifyMobile, verifyNavigation } from "./verify-behavior.mjs"
import { FOUNDATIONS } from "../../../packages/sable/dist/foundations/index.js"

const origin = "http://localhost:4000"
const dist = resolve(import.meta.dirname, "../dist")
const out = resolve(import.meta.dirname, "../../../.evidence/guardrails")
const types = { ".js": "application/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml", ".json": "application/json" }
const expected = FOUNDATIONS.flatMap(f => f.details.map(d => d.lintId).filter(Boolean)).sort()

async function respond(request) {
	const url = new URL(request.url())
	if (url.origin !== origin) return request.abort()
	let file = join(dist, decodeURIComponent(url.pathname))
	if (!file.startsWith(dist + sep)) return request.abort()
	try {
		if ((await stat(file)).isDirectory()) file = join(file, "index.html")
		return request.respond({ contentType: types[extname(file)], body: await readFile(file) })
	} catch {
		return request.respond({ status: 404 })
	}
}

await mkdir(out, { recursive: true })
const browser = await puppeteer.launch({ headless: true })
try {
	for (const [width, height, mode] of [[390, 844, "dark"], [1440, 960, "light"]]) {
		const page = await browser.newPage()
		const errors = []
		page.on("pageerror", error => errors.push(error.message))
		await page.setRequestInterception(true)
		// Hold the cover until the test has measured the unpainted image.
		let releaseCover
		const cover = new Promise(resolve => { releaseCover = resolve })
		page.on("request", async request => {
			if (new URL(page.url()).pathname === "/skeleton" && new URL(request.url()).pathname === "/media/edition-cover.svg") await cover
			await respond(request)
		})
		page.setDefaultTimeout(12000)
		await page.setViewport({ width, height, hasTouch: width < 500, isMobile: width < 500 })
		await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])
		await page.evaluateOnNewDocument(theme => localStorage.setItem("sable-docs-theme", theme), mode)
		const capture = name => page.screenshot({ path: join(out, `${name}-${mode}.png`) })
		const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url())
		const load = route => page.goto(origin + route, { waitUntil: "domcontentloaded" })
		const context = { page, load, fits, capture, width }
		await verifyNavigation(context)
		await verifyLoading(context, releaseCover)
		const search = 'main input[aria-label="Search lint rules"]'
		const links = "main a[href*='#']:has(code)"
		await load("/guardrails?mode=" + mode)
		await page.waitForSelector(search)
		const destinations = await page.$$eval(links, nodes => nodes.map(a => a.pathname + a.hash))
		assert.deepEqual(destinations.map(href => href.split("#")[1]).sort(), expected)
		assert.equal(await page.$("main [aria-expanded] code"), null, "Index repeats a topic example")
		await fits()
		await capture("guardrails")
		await page.click('main [aria-label="Filter by topic"] button::-p-text(Motion)')
		await page.type(search, "duration-150")
		await page.waitForSelector('main a[href="/motion#raw-duration"]')
		assert.equal((await page.$$(links)).length, 1)
		await page.click('main a[href="/motion#raw-duration"]')
		await page.waitForFunction(() => document.activeElement?.closest("#raw-duration") && document.activeElement.ariaExpanded === "true")
		assert.equal(await page.evaluate(() => localStorage.getItem("sable-docs-theme")), mode)
		await page.keyboard.press("Enter")
		await page.waitForSelector('#raw-duration button[aria-expanded="false"]')
		await page.keyboard.press("Enter")
		await page.waitForSelector('#raw-duration button[aria-expanded="true"]')
		await capture("motion")

		// Check every destination once on desktop. Each topic must contain
		// exactly its own rules, and a direct URL must open the requested one.
		const paths = new Set(destinations.map(href => href.split("#")[0]))
		for (const path of width > 500 ? paths : ["/accessibility"]) {
			const ids = destinations.filter(h => h.startsWith(path + "#")).map(h => h.split("#")[1])
			const target = path === "/accessibility" ? "unlabeled-field" : ids[0]
			await load(path + "#" + target)
			await page.waitForFunction(id => document.activeElement?.closest("#" + id) &&
				document.activeElement.ariaExpanded === "true", {}, target)
			assert.deepEqual(await page.$$eval("main [id] > * button[aria-expanded] code", nodes => nodes.map(n => n.textContent)), ids, path)
			await fits()
			if (path === "/accessibility") {
				await page.type('main input[placeholder="Nova Reed"]', " Jones")
				assert.equal(await page.$eval('main input[placeholder="Display name"]', el => el.value), "Nova Reed Jones")
				await capture("accessibility")
			}
		}
		await load("/input")
		const input = "main [data-docs-example] input:not([type=hidden])"
		const basic = 'main [data-docs-example]:has(input[placeholder="Nova Reed"])'
		await page.waitForSelector(basic + " label")
		await page.waitForSelector('main [data-docs-example] input[placeholder="you@example.com"]')
		assert(await page.$$eval(input, fields => fields.every(field =>
			[...field.labels].some(label => label.textContent.trim() && label.getClientRects().length),
		)), "Every Input example needs an associated visible label")
		await page.click(basic + " label")
		await page.keyboard.type("Ada")
		assert(await page.$eval(basic + " input", el => el.value === "Ada" && el.labels[0].textContent.trim() === "Display name"))
		if (width < 500) assert(await page.$eval(input, el => parseFloat(getComputedStyle(el).fontSize) >= 16))
		await fits()
		await capture("input")
		await page.click(basic + ' [role="tab"]::-p-text(Code)')
		await page.waitForFunction(() => [...document.querySelectorAll("main [data-docs-example] code")].some(el => el.textContent.includes('label="Display name"')))
		if (width < 500) await verifyMobile(context)
		assert.deepEqual(errors, [])
		console.log(`Navigation, layout, loading and Input passed at ${width}px in ${mode} mode. Checked ${expected.length} examples across ${paths.size} pages.`)
		await page.close()
	}
} finally {
	await browser.close()
}
