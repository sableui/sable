"use client"

import { useState } from "react"
import { Avatar } from "../components/avatar"
import { Badge } from "../components/badge"
import { Button } from "../components/button"
import { Card, CardContent } from "../components/card"
import { Entity } from "../components/entity"
import { Field, Form } from "../components/form"
import { GradientArt } from "../components/gradient-art"
import { Input } from "../components/input"
import { Separator } from "../components/separator"
import { Region, Stack } from "../layout"
import { Icon } from "../icon"

// ---pattern-code---

export function AuthPage() {
	const [pending, setPending] = useState(false)
	const [errors, setErrors] = useState<Record<string, string>>({})

	return (
		<main className="grid min-h-dvh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
			<Region max="form" safeArea={["top", "bottom"]} className="flex min-w-0 flex-col">
				{/* safeArea owns the region's own padding, so the breathing room sits one level in. */}
				<Stack gap={0} className="flex-1 py-8 sm:py-10">
					<a href="/" className="flex items-center gap-2.5 self-start rounded-sm motion-interactive motion-press">
						{/* The same mark the app shell's sidebar and header carry. */}
						<Icon name="gem" variant="solid" className="text-2xl" />
						<span className="text-title-lg">Atelier</span>
					</a>

					<Stack gap={4} justify="center" className="flex-1 py-12">
						<Stack gap={1.5}>
							<h1 className="text-heading-1">Welcome back</h1>
							<p className="text-body-lg text-muted-foreground">
								Sign in to pick up where you and your team left off.
							</p>
						</Stack>

						<Form
							className="gap-5"
							errors={errors}
							onFormSubmit={() => {
								setPending(true)
								// Replace with your auth call; a rejected sign-in comes back as a field error.
								setTimeout(() => {
									setPending(false)
									setErrors({ password: "That email and password don’t match. Try again or reset your password." })
								}, 900)
							}}
						>
							<Field label="Email" name="email" validate={(value) => (value ? null : "Enter your email address.")}>
								<Input type="email" autoComplete="email webauthn" placeholder="you@example.com" />
							</Field>
							<Stack gap={1.5}>
								<Field label="Password" name="password" validate={(value) => (value ? null : "Enter your password.")}>
									<Input type="password" autoComplete="current-password" />
								</Field>
								<a href="/forgot-password" className="hit-target self-end text-body-sm text-muted-foreground link-underline motion-interactive">
									Forgot password?
								</a>
							</Stack>
							<Button type="submit" size="cta" loading={pending} loadingLabel="Signing in" className="w-full">
								Sign in
							</Button>
						</Form>

						<Separator label="or" />

						<Stack gap={1.5}>
							<Button variant="outline" size="cta" className="w-full" iconStart={<Icon name="key" />}>
								Sign in with a passkey
							</Button>
							<Button variant="outline" size="cta" className="w-full" iconStart={<Icon name="mail" />}>
								Email me a sign-in link
							</Button>
						</Stack>

						<p className="text-body-md text-muted-foreground">
							No account?{" "}
							<a href="/signup" className="hit-target link-underline motion-interactive text-foreground">
								Create one
							</a>
						</p>
					</Stack>

					<p className="text-body-xs text-muted-foreground">
						By signing in you agree to the{" "}
						<a href="/terms" className="link-underline motion-interactive">
							Terms
						</a>{" "}
						and{" "}
						<a href="/privacy" className="link-underline motion-interactive">
							Privacy Policy
						</a>
						.
					</p>
				</Stack>
			</Region>

			{/* The brand panel is decoration: on a phone the form is the whole screen. */}
			<aside aria-label="Customer story" className="hidden p-3 lg:flex">
				{/* Art painted from the theme's tones over its brand, so it follows every look. */}
				<GradientArt seed="Untitled (gold rush)" className="flex flex-1 flex-col justify-end rounded-xl p-8">
					<Card className="max-w-md">
						<CardContent>
							<Stack gap={3}>
								<Badge tone="1" className="self-start">
									Customer story
								</Badge>
								<p className="sable-quote text-title-lg">
									We moved three teams over in a week, and nobody asked for the old tool back.
								</p>
								<Entity
									className="p-0"
									leading={<Avatar variant="art" fallback="MO" />}
									title="Mara Okafor"
									subtitle="Head of Design, Northwind"
								/>
							</Stack>
						</CardContent>
					</Card>
				</GradientArt>
			</aside>
		</main>
	)
}
