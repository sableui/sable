import { act, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { axe } from "jest-axe"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { renderWithProviders, screen, within } from "../../test/render"
import { MotionProvider } from "../../motion/MotionProvider"
import { Button } from "../button"
import { TaskAdd, TaskGroup, TaskList, TaskRecord, TaskRow } from "./task-list"

/** Hold every row animation open until the test finishes it. */
function holdAnimations() {
	const running: { onfinish: (() => void) | null; cancel: () => void }[] = []
	Element.prototype.animate = vi.fn(() => {
		const animation = { onfinish: null, cancel: vi.fn() }
		running.push(animation)
		return animation as unknown as Animation
	})
	return running
}

const nativeAnimate = Element.prototype.animate
afterEach(() => {
	Element.prototype.animate = nativeAnimate
})

function Queue({ initial = ["Call Sofia", "Take the meter", "Hire the tower"], onDone = () => {} }: { initial?: string[]; onDone?: (title: string) => void }) {
	const [tasks, setTasks] = useState(initial)
	return (
		<TaskList label="Your tasks" empty={<p>Nothing due</p>}>
			<TaskAdd onAdd={(title) => setTasks((all) => [...all, title])} />
			<TaskGroup title="Today">
				{tasks.map((title) => (
					<TaskRow
						key={title}
						title={title}
						due="17:00"
						actions={<Button size="sm">Move {title}</Button>}
						onComplete={() => {
							onDone(title)
							setTasks((all) => all.filter((t) => t !== title))
						}}
					/>
				))}
			</TaskGroup>
		</TaskList>
	)
}

describe("TaskList", () => {
	it("names the list, each group with its count, and each checkbox", async () => {
		const { container } = renderWithProviders(
			<TaskList label="Your tasks">
				<TaskGroup title="Overdue">
					<TaskRow
						title="Ask the fitters"
						record={<TaskRecord render={<a href="/oru" />}>Oru Kitchen</TaskRecord>}
						due="17 Nov"
						overdue="5 days late"
						onComplete={() => {}}
					/>
					<TaskRow title="Send the quote" due="18 Nov" overdue onComplete={() => {}} />
				</TaskGroup>
				<TaskGroup title="Later">{[]}</TaskGroup>
			</TaskList>,
		)
		expect(screen.getByRole("group", { name: "Your tasks" })).toBeInTheDocument()
		const group = screen.getByRole("region", { name: "Overdue 2" })
		expect(within(group).getAllByRole("listitem")).toHaveLength(2)
		expect(screen.getByRole("checkbox", { name: "Ask the fitters" })).not.toBeChecked()
		expect(screen.getByRole("link", { name: "Oru Kitchen" })).toHaveAttribute("href", "/oru")
		expect(screen.getByText("5 days late, 17 Nov")).toHaveClass("text-destructive")
		expect(screen.getByText("Overdue, 18 Nov")).toBeInTheDocument()
		expect(screen.queryByText("Later")).not.toBeInTheDocument()
		expect((await axe(container)).violations).toEqual([])
	})

	it("completes at once where nothing can animate, and passes focus on", async () => {
		const done = vi.fn()
		renderWithProviders(<Queue onDone={done} />)
		await userEvent.click(screen.getByRole("checkbox", { name: "Take the meter" }))
		expect(done).toHaveBeenCalledExactlyOnceWith("Take the meter")
		expect(screen.queryByText("Take the meter")).not.toBeInTheDocument()
		expect(screen.getByRole("checkbox", { name: "Hire the tower" })).toHaveFocus()
	})

	it("focuses the list when the last row leaves", async () => {
		renderWithProviders(<Queue initial={["Call Sofia"]} />)
		await userEvent.click(screen.getByRole("checkbox"))
		expect(screen.getByRole("group", { name: "Your tasks" })).toHaveFocus()
		expect(screen.queryByRole("region")).not.toBeInTheDocument()
	})

	it("waits for the row to close, and clearing the box first cancels it", async () => {
		const running = holdAnimations()
		const done = vi.fn()
		renderWithProviders(<Queue onDone={done} />)
		const box = screen.getByRole("checkbox", { name: "Call Sofia" })
		await userEvent.click(box)
		expect(box).toBeChecked()
		expect(done).not.toHaveBeenCalled()
		await userEvent.click(box)
		expect(box).not.toBeChecked()
		expect(done).not.toHaveBeenCalled()
		await userEvent.click(box)
		act(() => running.at(-1)?.onfinish?.())
		expect(done).toHaveBeenCalledExactlyOnceWith("Call Sofia")
	})

	it("still waits with motion off, without animating", async () => {
		holdAnimations()
		const done = vi.fn()
		renderWithProviders(
			<MotionProvider policy="off">
				<Queue onDone={done} />
			</MotionProvider>,
		)
		const box = screen.getByRole("checkbox", { name: "Call Sofia" })
		await userEvent.click(box)
		expect(box).toBeChecked()
		expect(done).not.toHaveBeenCalled()
		await waitFor(() => expect(done).toHaveBeenCalledExactlyOnceWith("Call Sofia"))
		expect(Element.prototype.animate).not.toHaveBeenCalled()
	})

	it("does not lose a completion when the page goes mid-way", async () => {
		holdAnimations()
		const done = vi.fn()
		const { unmount } = renderWithProviders(<Queue onDone={done} />)
		await userEvent.click(screen.getByRole("checkbox", { name: "Call Sofia" }))
		unmount()
		expect(done).toHaveBeenCalledExactlyOnceWith("Call Sofia")
	})

	it("brings back a row the caller kept, once its promise settles", async () => {
		let settle = () => {}
		renderWithProviders(
			<TaskList label="Your tasks">
				<TaskGroup>
					<TaskRow title="Call Sofia" onComplete={() => new Promise<void>((resolve) => { settle = resolve })} />
				</TaskGroup>
			</TaskList>,
		)
		await userEvent.click(screen.getByRole("checkbox"))
		expect(screen.getByRole("listitem")).toHaveAttribute("data-leaving")
		await act(async () => settle())
		expect(screen.getByRole("listitem")).not.toHaveAttribute("data-leaving")
		expect(screen.getByRole("checkbox")).not.toBeChecked()
	})

	it("ticks in place for a list that keeps what is done", async () => {
		const change = vi.fn()
		renderWithProviders(
			<TaskList label="Checklist">
				<TaskGroup>
					<TaskRow title="Pack the meter" done onDoneChange={change} />
				</TaskGroup>
			</TaskList>,
		)
		expect(screen.getByRole("checkbox")).toBeChecked()
		await userEvent.click(screen.getByRole("checkbox"))
		expect(change).toHaveBeenCalledExactlyOnceWith(false)
	})

	it("moves between checkboxes with the arrows, and reaches the actions with Tab", async () => {
		renderWithProviders(<Queue />)
		screen.getByRole("checkbox", { name: "Call Sofia" }).focus()
		await userEvent.keyboard("{ArrowDown}")
		expect(screen.getByRole("checkbox", { name: "Take the meter" })).toHaveFocus()
		await userEvent.keyboard("{End}")
		expect(screen.getByRole("checkbox", { name: "Hire the tower" })).toHaveFocus()
		await userEvent.tab()
		expect(screen.getByRole("button", { name: "Move Hire the tower" })).toHaveFocus()
	})

	it("adds in place, trimmed, and stays ready for the next", async () => {
		renderWithProviders(<Queue initial={[]} />)
		const field = screen.getByRole("textbox", { name: "Add a task" })
		await userEvent.type(field, "   {Enter}")
		expect(screen.queryByRole("listitem")).not.toBeInTheDocument()
		await userEvent.clear(field)
		await userEvent.type(field, " Book the van {Enter}")
		expect(screen.getByRole("checkbox", { name: "Book the van" })).toBeInTheDocument()
		expect(field).toHaveValue("")
		expect(field).toHaveFocus()
		await userEvent.type(field, "Half a thought{Escape}")
		expect(field).toHaveValue("")
	})
})
