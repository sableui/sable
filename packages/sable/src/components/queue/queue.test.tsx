import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, renderWithProviders, screen, waitFor, within } from "../../test/render"
import { MenuItem } from "../menu"
import { TrackRow } from "../track-list"
import { Queue, QueueItem, type QueueMove } from "./queue"

function PlayQueue({ onMove, refuse = false }: { onMove?: (move: QueueMove) => void; refuse?: boolean }) {
	const [next, setNext] = useState(["Harbor lights", "Undertow", "Glasshouse"])
	return (
		<Queue
			current={<TrackRow id="now" title="Low tide" current playing />}
			summary="3 songs"
			onMove={(move) => {
				onMove?.(move)
				setNext((list) => {
					const rest = list.filter((id) => id !== move.id)
					return [...rest.slice(0, move.index), move.id, ...rest.slice(move.index)]
				})
			}}
			onClear={() => setNext([])}
		>
			{next.map((name) => (
				<QueueItem
					key={name}
					id={name}
					title={name}
					onRemove={() => !refuse && setNext((list) => list.filter((id) => id !== name))}
					actions={<MenuItem>Go to album</MenuItem>}
				/>
			))}
		</Queue>
	)
}

const item = (name: string) => screen.getByRole("group", { name })
const order = () => screen.getAllByRole("listitem").map((el) => el.dataset.boardCard)

describe("Queue", () => {
	it("has a section for now and one for next", async () => {
		const { container } = renderWithProviders(<PlayQueue />)
		expect(screen.getByRole("heading", { name: "Now playing" })).toBeInTheDocument()
		expect(within(screen.getByRole("region", { name: "Now playing" })).getByText("Low tide")).toBeInTheDocument()
		expect(screen.getByRole("list", { name: "Next up" }).children).toHaveLength(3)
		expect((await axe(container)).violations).toEqual([])
	})

	it("reorders from the keyboard, announces it and keeps focus", async () => {
		const onMove = vi.fn()
		renderWithProviders(<PlayQueue onMove={onMove} />)
		item("Harbor lights").focus()
		await userEvent.keyboard(" {ArrowDown}{Enter}")
		expect(onMove).toHaveBeenCalledWith({ id: "Harbor lights", index: 1 })
		expect(order()).toEqual(["Undertow", "Harbor lights", "Glasshouse"])
		expect(item("Harbor lights")).toHaveFocus()
		expect(screen.getByText("Moved Harbor lights to Next up, position 2 of 3.")).toBeInTheDocument()
	})

	it("moves from an item's menu", async () => {
		renderWithProviders(<PlayQueue />)
		await userEvent.click(screen.getByRole("button", { name: "Actions for Glasshouse" }))
		expect(await screen.findByRole("menuitem", { name: "Move down" })).toHaveAttribute("aria-disabled", "true")
		expect(screen.getByRole("menuitem", { name: "Go to album" })).toBeInTheDocument()
		await userEvent.click(screen.getByRole("menuitem", { name: "Play next" }))
		expect(order()).toEqual(["Glasshouse", "Harbor lights", "Undertow"])
	})

	it("removes from the menu or with Delete, and focus goes to the next item", async () => {
		renderWithProviders(<PlayQueue />)
		await userEvent.click(screen.getByRole("button", { name: "Actions for Harbor lights" }))
		await userEvent.click(await screen.findByRole("menuitem", { name: "Remove from queue" }))
		expect(order()).toEqual(["Undertow", "Glasshouse"])
		expect(screen.getByText("Removed Harbor lights from the queue.")).toBeInTheDocument()
		await waitFor(() => expect(item("Undertow")).toHaveFocus())
		fireEvent.keyDown(item("Undertow"), { key: "Delete" })
		expect(order()).toEqual(["Glasshouse"])
		await waitFor(() => expect(item("Glasshouse")).toHaveFocus())
	})

	it("announces nothing when the app keeps the item", () => {
		renderWithProviders(<PlayQueue refuse />)
		fireEvent.keyDown(item("Undertow"), { key: "Delete" })
		expect(screen.queryByText(/Removed/)).toBeNull()
	})

	it("clears what is next and leaves what is playing", async () => {
		renderWithProviders(<PlayQueue />)
		await userEvent.click(screen.getByRole("button", { name: "Clear" }))
		expect(screen.getByText("Nothing is queued")).toBeInTheDocument()
		expect(screen.getByText("Low tide")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled()
	})
})
