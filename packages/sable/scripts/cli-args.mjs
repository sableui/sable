/**
 * One flag parser for the commands that take positional arguments: `inspect`,
 * `capture` and `gap`.
 *
 * `values` are the flags that take a value, `switches` the ones that do not.
 * A flag in `repeat` may be given more than once, and its value is always a
 * list; any other keeps the last one given. `code` and `suggestions` go on the
 * error, which is how each command keeps its own.
 */
export function parseArgs(argv, { values, switches, repeat = [], code = "ERR_BAD_FLAG", suggestions }) {
	const bad = (message) => Object.assign(new Error(message), { code, ...(suggestions ? { suggestions } : {}) })
	const flags = new Map()
	const positional = []
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i]
		if (values.includes(arg)) {
			const value = argv[++i]
			if (!value || value.startsWith("--")) throw bad(`${arg} needs a value.`)
			flags.set(arg, repeat.includes(arg) ? [...(flags.get(arg) ?? []), value] : value)
		} else if (switches.includes(arg)) flags.set(arg, true)
		else if (arg.startsWith("--")) throw bad(`Unknown flag: ${arg}`)
		else positional.push(arg)
	}
	return { flags, positional }
}
