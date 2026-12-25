// The bundler's build-mode flag, as Base UI and React read it.
declare const process: { env: { NODE_ENV?: string } }

/**
 * Whether to print development warnings. Inside try, not behind `typeof
 * process`: bundlers replace the literal `process.env.NODE_ENV` text, and a
 * typeof guard would read "undefined" in a Vite dev build and silence them
 * there. A build that defines nothing throws, which reads as production.
 */
export function isDevelopment() {
	try {
		return process.env.NODE_ENV !== "production"
	} catch {
		return false
	}
}
