import assert from "node:assert/strict"

const nav = 'nav[aria-label="Documentation"]'
const trigger = 'button[aria-label="Open navigation"]'

async function checkLandmarks(page, path) {
	const result = await page.evaluate(() => {
		const landmarks = [...document.querySelectorAll("nav")].filter(n => n.getClientRects().length && !n.closest("[inert]"))
		const docs = landmarks.find(n => n.ariaLabel === "Documentation")
		const areas = landmarks.find(n => n.ariaLabel === "Sections")
		return {
			names: landmarks.filter(n => !n.closest("main")).map(n => n.ariaLabel).sort(),
			nested: landmarks.some(n => n.querySelector("nav")),
			current: [...docs.querySelectorAll('[aria-current="page"]')].map(a => a.pathname),
			sections: [...areas.querySelectorAll("[aria-current]")].map(a => a.ariaCurrent),
			empty: [...document.querySelectorAll('a[href]')].filter(a => ["", "#"].includes(a.getAttribute("href").trim())).length,
		}
	})
	assert.deepEqual(result, {
		names: ["Documentation", "Sections"], nested: false,
		current: [path], sections: ["true"], empty: 0,
	}, path)
}

// Tab onto both ends of a scrolling list. Include the 2px focus ring
// when comparing the row to the viewport and every clipping ancestor.
async function checkFocus(page, selector) {
	for (const first of [true, false]) {
		await page.$$eval(selector, (items, start) => items.at(start ? 1 : -2).focus(), first)
		if (first) await page.keyboard.down("Shift")
		await page.keyboard.press("Tab")
		if (first) await page.keyboard.up("Shift")
		const issue = await page.$$eval(selector, (items, start) => {
			const item = items.at(start ? 0 : -1)
			if (!item.matches(":focus-visible")) return "Keyboard focus missed " + item.textContent
			const style = getComputedStyle(item)
			if (style.boxShadow === "none" && style.outlineStyle === "none") return "No focus indicator"
			const r = item.getBoundingClientRect()
			const clips = (a, b, min, max) => a - 2 < min - 0.5 || b + 2 > max + 0.5
			if (clips(r.top, r.bottom, 0, innerHeight) || clips(r.left, r.right, 0, innerWidth)) return item.textContent + " clipped by viewport " + JSON.stringify(r)
			for (let p = item.parentElement; p; p = p.parentElement) {
				const box = p.getBoundingClientRect()
				const css = getComputedStyle(p)
				if ((css.overflowY !== "visible" && clips(r.top, r.bottom, box.top, box.bottom)) ||
					(css.overflowX !== "visible" && clips(r.left, r.right, box.left, box.right))) {
					return item.textContent + " clipped by " + p.className
				}
			}
			return null
		}, first)
		assert.equal(issue, null)
	}
}

export async function verifyNavigation({ page, load, width, capture }) {
	const mobile = width < 1024
	const list = mobile ? '[role="dialog"] ' + nav : nav
	async function open() {
		if (mobile) await page.click(trigger)
		await page.waitForSelector(list + " a", { visible: true })
		if (mobile) await page.waitForFunction(() => Math.abs(document.querySelector('[role="dialog"]').getBoundingClientRect().left) < 0.5)
	}
	async function dismiss() {
		await page.keyboard.press("Escape")
		await page.waitForFunction(s => document.activeElement?.matches(s), {}, trigger)
	}
	async function checkRoute(path) {
		await page.waitForFunction(route => location.pathname === route &&
			document.activeElement?.matches("main h1") && document.title.includes(document.activeElement.innerText), {}, path)
		await open()
		await checkLandmarks(page, path)
	}
	await load("/input")
	await page.waitForSelector("main h1")
	await open()
	await checkLandmarks(page, "/input")
	await checkFocus(page, list + " a")
	if (mobile) {
		await dismiss()
		await open()
	}
	await page.click(list + ' a[href="/textarea"]')
	await checkRoute("/textarea")
	if (mobile) await dismiss()
	await page.goBack()
	await checkRoute("/input")
	if (mobile) await dismiss()

	await load("/side-nav")
	const settings = 'main nav[aria-label="Settings"]'
	await page.waitForSelector(settings)
	await page.keyboard.press("Tab")
	assert(await page.$eval('a[href="#main-content"]', el => el === document.activeElement))
	await page.keyboard.press("Enter")
	await page.waitForFunction(() => location.hash === "#main-content")
	assert(await page.$eval("main h1", heading => [...document.querySelectorAll("header")].every(header =>
		getComputedStyle(header).position !== "sticky" || header.getBoundingClientRect().bottom <= heading.getBoundingClientRect().top,
	)), "Sticky header covers the skip destination")
	await page.keyboard.press("Tab")
	assert(await page.evaluate(() => !!document.activeElement?.closest("main")), "Skip link should bypass navigation")
	await page.focus(settings + " button")
	await page.keyboard.press("Tab")
	await page.keyboard.press("Enter")
	assert.deepEqual(await page.$$eval(settings + ' [aria-current="page"]', items => items.map(i => i.textContent)), ["Security"])
	await capture("side-nav")
}

export async function verifyLoading({ page, load, fits, capture }, releaseCover) {
	await load("/button")
	const group = 'main [aria-label="Save example"]'
	const widths = () => page.$$eval(group + " :is(button, a)", buttons => buttons.map(b => b.getBoundingClientRect().width))
	await page.waitForSelector(group)
	const idle = await widths()
	assert.equal(idle.length, 2)
	await page.click(group + " button")
	await page.waitForSelector(group + ' button[aria-disabled="true"][aria-busy="true"]')
	assert.deepEqual(await widths(), idle, "Action width changed while saving")
	const link = group + ' a[aria-busy="true"][aria-disabled="true"]'
	await page.focus(link)
	await page.keyboard.press("Enter")
	await page.keyboard.press("Enter")
	assert(await page.$eval(link, a => !a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))))
	assert.equal(new URL(page.url()).pathname, "/button")
	await capture("saving")
	await page.waitForSelector(group + ' button:not([aria-busy])')
	assert.deepEqual(await widths(), idle)
	await page.focus(group + " a")
	await page.keyboard.press("Enter")
	await page.waitForFunction(() => location.pathname === "/input")

	await load("/skeleton")
	const region = 'main section[aria-label="Latest issues"]'
	const choose = (group, value) => page.click(`main [aria-label="${group}"] button::-p-text(${value})`)
	const state = value => choose("Request state", value)
	const height = () => page.$eval(region, el => el.getBoundingClientRect().height)
	const rows = () => page.$$eval(region + " :is(tr, li, dt, dd)", nodes => nodes.map(node => {
		const r = node.getBoundingClientRect()
		return [r.top, r.height, r.width]
	}))
	const busy = async value => {
		await page.waitForSelector(region + `[aria-busy="${value}"]`)
		assert.equal(!!await page.$(region + " .motion-shimmer"), value)
	}
	await page.waitForSelector(region)
	for (const [layout, content] of [["Table", "table"], ["Card", "img"], ["Feed", "ul"], ["Details", "dl"]]) {
		await state("Loading")
		await choose("Content layout", layout)
		await busy(true)
		await fits()
		const before = await height()
		const positions = await rows()
		assert(before > 0)
		if (layout === "Card") await capture("card-loading")
		await state("Loaded")
		await busy(false)
		await page.waitForSelector(region + " " + content)
		if (layout === "Card") {
			const img = region + " img"
			const pending = await page.$eval(img, el => [el.complete, el.getBoundingClientRect().height])
			assert(!pending[0] && pending[1] > 0, "Space must be reserved before the image arrives")
			assert.equal(await height(), before)
			releaseCover()
			await page.$eval(img, el => el.decode())
			assert.equal(await page.$eval(img, el => el.getBoundingClientRect().height), pending[1])
			await capture("card-loaded")
		}
		assert.equal(await height(), before, layout + " changed height on load")
		assert.deepEqual(await rows(), positions, layout + " rows shifted on load")
	}
	await state("Empty")
	await busy(false)
	assert.match(await page.$eval(region, el => el.innerText), /No issues yet/)
	await state("Error")
	await busy(false)
	await page.click(region + ' [role="alert"] button')
	await busy(true)
	await busy(false)
	assert(await page.$eval(region, el => el === document.activeElement), "Focus lost on retry")
	assert.match(await page.$eval(region, el => el.innerText), /Night sky/)
}

export async function verifyMobile({ page, load, fits, capture }) {
	for (const theme of ["sable", "prism"]) {
		for (const slug of ["input", "textarea", "number-field", "search-input", "combobox", "otp-field", "scrub-field"]) {
			await load(`/${slug}?theme=${theme}`)
			const selector = "main :is(input:not([type=hidden]), textarea)"
			await page.waitForSelector(selector)
			assert.equal(await page.evaluate(() => localStorage.getItem("sable-docs-theme-id")), theme)
			const fields = await page.$$eval(selector, nodes => nodes.filter(n => !n.disabled && !n.readOnly && n.getClientRects().length)
				.map(n => ({ size: parseFloat(getComputedStyle(n).fontSize), compact: !!n.closest('[data-density="compact"]') })))
			assert(fields.length && fields.every(n => n.size >= 16), slug + " " + theme + " " + JSON.stringify(fields))
			if (slug === "input") assert.equal(new Set(fields.map(n => n.compact)).size, 2)
			await fits()
		}
		await page.keyboard.down("Control")
		await page.keyboard.press("k")
		await page.keyboard.up("Control")
		const search = 'input[aria-label="Command search"]'
		await page.waitForSelector(search, { visible: true })
		assert(await page.$eval(search, el => parseFloat(getComputedStyle(el).fontSize) >= 16))
		await page.keyboard.press("Escape")
	}
	await load("/preview/chat-panel")
	const action = 'button[aria-label="Stop answering"]'
	await page.waitForSelector(action)
	for (const [width, height] of [[390, 844], [390, 580], [320, 568]]) {
		await page.setViewport({ width, height, hasTouch: true, isMobile: true })
		await fits()
		assert(await page.$eval(action, el => {
			const rect = el.getBoundingClientRect()
			return rect.top >= 0 && rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth &&
				el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
		}), `Composer action obscured at ${width}×${height}`)
	}
	await capture("chat")
}
