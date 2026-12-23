import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, renderWithProviders, screen, waitFor, within } from "../../test/render"
import { OverflowMenu } from "../overflow-menu"
import { Board, BoardCard, BoardColumn, BoardMoveItems, type BoardMove, type BoardProps } from "./board"

const START: Record<string, string[]> = {
	Lead: ["Acme", "Birch", "Corvid"],
	Proposal: ["Hartwell", "Delta"],
	Won: [],
}

function apply(data: Record<string, string[]>, { id, to, index }: BoardMove) {
	return Object.fromEntries(
		Object.entries(data).map(([column, ids]) => {
			const rest = ids.filter((item) => item !== id)
			return [column, column === to ? [...rest.slice(0, index), id, ...rest.slice(index)] : rest]
		}),
	)
}

function Pipeline({
	onMove,
	update = true,
	delay,
	...props
}: Partial<BoardProps> & { update?: boolean; delay?: number }) {
	const [data, setData] = useState(START)
	return (
		<Board
			label="Pipeline"
			{...props}
			onMove={(move) => {
				onMove?.(move)
				if (!update) return
				if (delay) setTimeout(() => act(() => setData((d) => apply(d, move))), delay)
				else setData((d) => apply(d, move))
			}}
		>
			{Object.entries(data).map(([column, ids]) => (
				<BoardColumn
					key={column}
					id={column}
					title={column === "Won" ? <em>Won</em> : column}
					label={column === "Won" ? "Closed won" : undefined}
					count={ids.length}
					accepts={column === "Won" ? ({ from }) => from === "Proposal" : undefined}
					rejectedLabel="Needs a proposal first"
				>
					{ids.map((id) => (
						<BoardCard key={id} id={id} label={id}>
							<a href="#open">{`Open ${id}`}</a>
							<OverflowMenu label={`Actions for ${id}`}>
								<BoardMoveItems />
							</OverflowMenu>
						</BoardCard>
					))}
				</BoardColumn>
			))}
		</Board>
	)
}

const card = (name: string) => screen.getByRole("group", { name })
const order = (column: string) =>
	within(screen.getByRole("group", { name: column }))
		.queryAllByRole("listitem")
		.map((li) => li.getAttribute("data-board-card"))
const status = () => screen.getByRole("status").textContent?.replace("\u00a0", "")

describe("Board from the keyboard", () => {
	it("moves a card to another column, announces each step and keeps focus on it", async () => {
		const user = userEvent.setup()
		const onMove = vi.fn()
		renderWithProviders(<Pipeline onMove={onMove} />)
		card("Birch").focus()

		await user.keyboard(" ")
		expect(status()).toBe("Picked up Birch. Lead, position 2 of 3.")
		expect(card("Birch")).toHaveAttribute("data-lifted", "keyboard")

		await user.keyboard("{ArrowRight}")
		expect(status()).toBe("Proposal, position 2 of 3.")
		await user.keyboard("{ArrowUp}")
		expect(status()).toBe("Proposal, position 1 of 3.")
		expect(onMove).not.toHaveBeenCalled()

		await user.keyboard("{Enter}")
		expect(onMove).toHaveBeenCalledExactlyOnceWith({ id: "Birch", from: "Lead", to: "Proposal", index: 0 })
		expect(order("Proposal")).toEqual(["Birch", "Hartwell", "Delta"])
		expect(status()).toBe("Moved Birch to Proposal, position 1 of 3.")
		expect(card("Birch")).toHaveFocus()
		expect(card("Birch")).not.toHaveAttribute("data-lifted")
	})

	it("reorders within a column, counting the index without the card", async () => {
		const user = userEvent.setup()
		const onMove = vi.fn()
		renderWithProviders(<Pipeline onMove={onMove} />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowDown}{Enter}")
		expect(onMove).toHaveBeenCalledWith({ id: "Acme", from: "Lead", to: "Lead", index: 1 })
		expect(order("Lead")).toEqual(["Birch", "Acme", "Corvid"])
		expect(card("Acme")).toHaveFocus()

		await user.keyboard("{Enter}{End}{Enter}")
		expect(order("Lead")).toEqual(["Birch", "Corvid", "Acme"])
	})

	it("cancels with Escape, without letting it reach what the board is in", async () => {
		const user = userEvent.setup()
		const onMove = vi.fn()
		const outside = vi.fn()
		renderWithProviders(
			<div onKeyDown={(event) => event.key === "Escape" && outside()}>
				<Pipeline onMove={onMove} />
			</div>,
		)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}{Escape}")
		expect(onMove).not.toHaveBeenCalled()
		expect(outside).not.toHaveBeenCalled()
		expect(status()).toBe("Move cancelled. Acme is back where it was.")
		expect(card("Acme")).toHaveFocus()
	})

	it("puts the card back when focus leaves it", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}")
		await user.tab()
		expect(card("Acme")).not.toHaveAttribute("data-lifted")
		expect(order("Lead")[0]).toBe("Acme")
	})

	it("moves focus between cards when nothing is picked up", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		card("Acme").focus()
		await user.keyboard("{ArrowDown}{ArrowDown}")
		expect(card("Corvid")).toHaveFocus()
		await user.keyboard("{ArrowRight}")
		expect(card("Delta")).toHaveFocus()
	})

	it("leaves keys pressed on a control inside the card alone", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		screen.getByRole("link", { name: "Open Acme" }).focus()
		await user.keyboard("{Enter}")
		expect(card("Acme")).not.toHaveAttribute("data-lifted")
	})

	it("refuses a column that does not accept the card, and stays picked up", async () => {
		const user = userEvent.setup()
		const onMove = vi.fn()
		const { container } = renderWithProviders(<Pipeline onMove={onMove} />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}{ArrowRight}")
		expect(status()).toBe("Closed won: Needs a proposal first")
		expect(container.querySelector('[data-slot="board-rejected"]')).toHaveTextContent("Needs a proposal first")
		await user.keyboard("{Enter}")
		expect(onMove).not.toHaveBeenCalled()
		expect(card("Acme")).toHaveAttribute("data-lifted", "keyboard")

		await user.keyboard("{ArrowLeft}{Enter}")
		expect(order("Proposal")).toContain("Acme")
	})
})

describe("what is announced", () => {
	it("names a column whose accepts is a new function on every render", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		card("Hartwell").focus()
		await user.keyboard("{Enter}{ArrowRight}{Enter}")
		expect(status()).toBe("Moved Hartwell to Closed won, position 1 of 1.")
	})

	it("does not claim a move the app did not make", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline update={false} />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}{Enter}")
		expect(status()).not.toMatch(/^Moved/)
		expect(card("Acme")).toHaveFocus()
	})

	it("announces a late move when it shows, and recovers the focus it lost", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline delay={30} />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}{Enter}")
		expect(status()).not.toMatch(/^Moved/)
		await waitFor(() => expect(status()).toBe("Moved Acme to Proposal, position 1 of 3."))
		expect(card("Acme")).toHaveFocus()
	})

	it("takes the caller's words", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline movedLabel={(at) => `${at.card} → ${at.column} ${at.position}/${at.count}`} />)
		card("Acme").focus()
		await user.keyboard("{Enter}{ArrowRight}{Enter}")
		expect(status()).toBe("Acme → Proposal 1/3")
	})
})

describe("the menu path", () => {
	async function pick(user: ReturnType<typeof userEvent.setup>, name: string, item: string) {
		await user.click(screen.getByRole("button", { name: `Actions for ${name}` }))
		await user.click(await screen.findByRole("menuitem", { name: item }))
	}

	it("moves to the end of a column and returns focus to the card", async () => {
		const user = userEvent.setup()
		const onMove = vi.fn()
		renderWithProviders(<Pipeline onMove={onMove} />)
		await pick(user, "Acme", "Proposal")
		expect(onMove).toHaveBeenCalledWith({ id: "Acme", from: "Lead", to: "Proposal", index: 2 })
		await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
		await waitFor(() => expect(card("Acme")).toHaveFocus())
		expect(status()).toBe("Moved Acme to Proposal, position 3 of 3.")
	})

	it("moves within the column, where the menu's trigger survives, and still ends on the card", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		await pick(user, "Acme", "Move down")
		expect(order("Lead")).toEqual(["Birch", "Acme", "Corvid"])
		await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
		await waitFor(() => expect(card("Acme")).toHaveFocus())
	})

	it("disables a column that refuses the card and says why", async () => {
		const user = userEvent.setup()
		renderWithProviders(<Pipeline />)
		await user.click(screen.getByRole("button", { name: "Actions for Acme" }))
		const won = await screen.findByRole("menuitem", { name: /Closed won/ })
		expect(won).toHaveAttribute("aria-disabled", "true")
		expect(won).toHaveTextContent("Needs a proposal first")
		expect(screen.queryByRole("menuitem", { name: "Lead" })).toBeNull()
	})
})

/* jsdom lays nothing out, so the columns are given rects: 200px wide, side by
   side, cards 50px tall. Scrolling, snap and the drop animation need a browser. */
describe("dragging", () => {
	let rects: { mockRestore: () => void } | undefined
	afterEach(() => rects?.mockRestore())

	function layout() {
		rects = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
			const columns = [...document.querySelectorAll("[data-board-column]")]
			const column = this.closest("[data-board-column]")
			const left = column ? columns.indexOf(column) * 200 : 0
			const slot = this.closest("[data-board-card]")
			if (slot && column) {
				const at = [...column.querySelectorAll("[data-board-card]")].indexOf(slot)
				return new DOMRect(left, 40 + at * 50, 200, 50)
			}
			return column ? new DOMRect(left, 0, 200, 600) : new DOMRect(0, 0, 600, 600)
		})
	}
	const at = (clientX: number, clientY: number, pointerType = "mouse") => ({
		clientX,
		clientY,
		pointerId: 1,
		pointerType,
		isPrimary: true,
		button: 0,
	})

	it("lifts a copy, shows where it will go, and drops there", () => {
		layout()
		const onMove = vi.fn()
		const { container } = renderWithProviders(<Pipeline onMove={onMove} />)
		fireEvent.pointerDown(card("Acme"), at(20, 60))
		fireEvent.pointerMove(window, at(22, 60))
		expect(document.querySelector("[data-board-ghost]")).toBeNull()

		fireEvent.pointerMove(window, at(250, 100))
		expect(document.querySelector("[data-board-ghost]")).not.toBeNull()
		expect(container.querySelector('[data-board-column="Proposal"]')).toHaveAttribute("data-over", "accepted")
		expect(container.querySelector('[data-slot="board-insertion"]')).not.toBeNull()

		fireEvent.pointerUp(window, at(250, 100))
		expect(onMove).toHaveBeenCalledExactlyOnceWith({ id: "Acme", from: "Lead", to: "Proposal", index: 1 })
		expect(order("Proposal")).toEqual(["Hartwell", "Acme", "Delta"])
		expect(document.querySelector("[data-board-ghost]")).toBeNull()
		expect(card("Acme")).toHaveFocus()
	})

	it("cancels with Escape, and when dropped off the board", () => {
		layout()
		const onMove = vi.fn()
		renderWithProviders(<Pipeline onMove={onMove} />)
		fireEvent.pointerDown(card("Acme"), at(20, 60))
		fireEvent.pointerMove(window, at(250, 100))
		fireEvent.keyDown(window, { key: "Escape" })
		expect(document.querySelector("[data-board-ghost]")).toBeNull()
		fireEvent.pointerUp(window, at(250, 100))

		fireEvent.pointerDown(card("Acme"), at(20, 60))
		fireEvent.pointerMove(window, at(250, 100))
		fireEvent.pointerUp(window, at(250, 900))
		expect(onMove).not.toHaveBeenCalled()
	})

	it("refuses a drop on a column that does not accept the card", () => {
		layout()
		const onMove = vi.fn()
		const { container } = renderWithProviders(<Pipeline onMove={onMove} />)
		fireEvent.pointerDown(card("Acme"), at(20, 60))
		fireEvent.pointerMove(window, at(450, 100))
		expect(container.querySelector('[data-board-column="Won"]')).toHaveAttribute("data-over", "rejected")
		expect(container.querySelector('[data-slot="board-insertion"]')).toBeNull()
		fireEvent.pointerUp(window, at(450, 100))
		expect(onMove).not.toHaveBeenCalled()
		expect(status()).toBe("Closed won: Needs a proposal first")
	})

	it("swallows the click a drag ends in, and no other", async () => {
		layout()
		const opened = vi.fn()
		renderWithProviders(
			<div onClick={opened}>
				<Pipeline />
			</div>,
		)
		fireEvent.pointerDown(card("Acme"), at(20, 60))
		fireEvent.pointerMove(window, at(20, 150))
		fireEvent.pointerUp(window, at(20, 150))
		fireEvent.click(card("Acme"))
		expect(opened).not.toHaveBeenCalled()
		await new Promise((resolve) => setTimeout(resolve))
		fireEvent.click(card("Acme"))
		expect(opened).toHaveBeenCalledOnce()
	})

	it("waits for a hold on touch, so a swipe still scrolls", () => {
		layout()
		vi.useFakeTimers()
		try {
			renderWithProviders(<Pipeline />)
			fireEvent.pointerDown(card("Acme"), at(20, 60, "touch"))
			fireEvent.pointerMove(window, at(20, 90, "touch"))
			act(() => void vi.advanceTimersByTime(500))
			expect(document.querySelector("[data-board-ghost]")).toBeNull()

			fireEvent.pointerDown(card("Acme"), at(20, 60, "touch"))
			// Scrolling is cancelled only once the card is held.
			expect(fireEvent.touchMove(card("Acme"))).toBe(true)
			act(() => void vi.advanceTimersByTime(300))
			expect(document.querySelector("[data-board-ghost]")).not.toBeNull()
			expect(fireEvent.touchMove(card("Acme"))).toBe(false)
			fireEvent.pointerCancel(window, at(20, 60, "touch"))
			expect(document.querySelector("[data-board-ghost]")).toBeNull()
		} finally {
			vi.useRealTimers()
		}
	})

	it("does not start on a menu trigger", () => {
		layout()
		renderWithProviders(<Pipeline />)
		fireEvent.pointerDown(screen.getByRole("button", { name: "Actions for Acme" }), at(20, 60))
		fireEvent.pointerMove(window, at(250, 100))
		expect(document.querySelector("[data-board-ghost]")).toBeNull()
	})
})

describe("structure", () => {
	it("names each column with its heading and shows what an empty one holds", async () => {
		const { container } = renderWithProviders(<Pipeline />)
		const lead = screen.getByRole("group", { name: "Lead" })
		expect(within(lead).getByRole("heading", { level: 3 })).toHaveTextContent("Lead")
		expect(within(lead).getAllByRole("listitem")).toHaveLength(3)
		expect(within(screen.getByRole("group", { name: "Won" })).getByText("No cards")).toBeInTheDocument()
		expect(card("Acme")).toHaveAccessibleDescription(/Press Space or Enter/)
		expect((await axe(container, { rules: { "heading-order": { enabled: false } } })).violations).toEqual([])
	})
})
