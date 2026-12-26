"use client"

import { useId, useRef, useState } from "react"
import { Avatar } from "../components/avatar"
import { Button } from "../components/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/card"
import { Label } from "../components/label"
import { LikeButton } from "../components/like-button"
import { RelativeTime } from "../components/relative-time"
import { Textarea } from "../components/textarea"
import { Icon } from "../icon"
import { cn } from "../lib/cn"

// ---block-code---
// Times are relative to the page load — replace with each comment's own timestamp.
const MINUTE = 60_000
const thread = [
	{
		id: "c1",
		author: { name: "Ana Chen", initials: "AC" },
		postedAt: Date.now() - 95 * MINUTE,
		text: "The new onboarding flow cut our setup time in half. Can we ship the checklist to everyone next week?",
		likes: 6,
		replies: [
			{
				id: "c2",
				author: { name: "Kofi Mensah", initials: "KM" },
				postedAt: Date.now() - 70 * MINUTE,
				text: "Yes, once the empty states are in. I'll have them ready by Thursday.",
				likes: 2,
			},
		],
	},
	{
		id: "c3",
		author: { name: "Amira Haddad", initials: "AH" },
		postedAt: Date.now() - 20 * MINUTE,
		text: "Research has three sessions booked on the checklist. Notes go in the shared folder as they land.",
		likes: 3,
		replies: [],
	},
]
const me = { name: "You", initials: "YO" }

type Reply = (typeof thread)[number]["replies"][number]
type Comment = Reply & { replies: Reply[] }

export interface CommentThreadBlockProps {
	className?: string
	/** false drops the card's surface and border — for a document side panel that already frames it. */
	framed?: boolean
	/** Called with the comment, and the id of the comment it replies to if it is a reply. */
	onComment?: (comment: { text: string; replyTo?: string }) => void
	/** Called with the comment's id and the new state when the reader likes or unlikes it. */
	onLikeChange?: (commentId: string, liked: boolean) => void
}

export function CommentThreadBlock({ className, framed = true, onComment, onLikeChange }: CommentThreadBlockProps) {
	const [comments, setComments] = useState<Comment[]>(thread)
	const [draft, setDraft] = useState("")
	// The comment being replied to, if any, and the top-level comment its reply joins.
	const [replyTo, setReplyTo] = useState<{ id: string; name: string; threadId: string } | null>(null)
	const field = useRef<HTMLTextAreaElement>(null)
	const fieldId = useId()

	const send = () => {
		const text = draft.trim()
		if (!text) return
		const added: Reply = { id: `c${Date.now()}`, author: me, postedAt: Date.now(), text, likes: 0 }
		setComments((current) =>
			replyTo
				? current.map((comment) => (comment.id === replyTo.threadId ? { ...comment, replies: [...comment.replies, added] } : comment))
				: [...current, { ...added, replies: [] }],
		)
		onComment?.(replyTo ? { text, replyTo: replyTo.id } : { text })
		setDraft("")
		setReplyTo(null)
	}

	const count = comments.reduce((sum, comment) => sum + 1 + comment.replies.length, 0)

	// One comment: who, when, what, and its two actions. A reply is the same, one level in.
	const renderComment = (comment: Reply, parent: Comment) => (
		<article className="flex gap-3" aria-label={`${comment.author.name}'s comment`}>
			<Avatar variant="art" size="sm" fallback={comment.author.initials} alt="" />
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<div className="flex flex-wrap items-baseline gap-x-2">
					<span className="text-title-sm">{comment.author.name}</span>
					<span className="text-caption text-muted-foreground">
						<RelativeTime date={comment.postedAt} />
					</span>
				</div>
				<p className="text-body-sm wrap-anywhere">{comment.text}</p>
				<div className="flex items-center gap-1">
					<LikeButton bleed="start" size="sm" count={comment.likes} onPressedChange={(liked) => onLikeChange?.(comment.id, liked)} />
					<Button
						variant="ghost"
						size="sm"
						aria-label={`Reply to ${comment.author.name}`}
						onClick={() => {
							setReplyTo({ id: comment.id, name: comment.author.name, threadId: parent.id })
							field.current?.focus()
						}}
					>
						Reply
					</Button>
				</div>
			</div>
		</article>
	)

	return (
		<Card variant={framed ? "default" : "flat"} className={cn("w-full max-w-md", className)}>
			<CardHeader>
				<CardTitle render={<h2 />}>Comments</CardTitle>
				<CardDescription>{count === 1 ? "1 comment" : `${count} comments`}</CardDescription>
			</CardHeader>
			<CardContent>
				<ol className="flex flex-col gap-5">
					{comments.map((comment) => (
						<li key={comment.id} className="flex flex-col gap-4">
							{renderComment(comment, comment)}
							{/* Replies sit one level in, on a rule that ties them to the comment. */}
							{comment.replies.length ? (
								<ol className="ms-4 flex flex-col gap-4 border-s border-border ps-4">
									{comment.replies.map((reply) => (
										<li key={reply.id}>{renderComment(reply, comment)}</li>
									))}
								</ol>
							) : null}
						</li>
					))}
				</ol>
			</CardContent>
			<CardFooter className="flex-col items-stretch gap-2">
				{/* One label, which says whom a reply goes to. The row keeps its height
				    when Cancel joins it, so the field does not move. */}
				<div className="flex min-h-(--control-sm) items-end justify-between gap-2">
					<Label htmlFor={fieldId}>{replyTo ? `Reply to ${replyTo.name}` : "Add a comment"}</Label>
					{replyTo ? (
						<Button variant="ghost" size="icon-sm" bleed="end" aria-label="Cancel reply" onClick={() => setReplyTo(null)}>
							<Icon name="xmark" />
						</Button>
					) : null}
				</div>
				<Textarea
					id={fieldId}
					ref={field}
					autoResize
					rows={2}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) send()
					}}
				/>
				<Button className="self-end" disabled={!draft.trim()} onClick={send}>
					{replyTo ? "Reply" : "Comment"}
				</Button>
			</CardFooter>
		</Card>
	)
}
