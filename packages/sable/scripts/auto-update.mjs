import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import { dirname, isAbsolute, join, relative, resolve } from "node:path"
import { detectPackageManager } from "./wiring.mjs"

export const LOCAL_SPEC = /^(?:file:|link:|workspace:|portal:|\.{0,2}\/)/

const managers = {
	pnpm: { lock: ["pnpm-lock.yaml"], install: "pnpm install --frozen-lockfile", cli: "pnpm exec sable" },
	npm: { lock: ["package-lock.json", "npm-shrinkwrap.json"], install: "npm ci", cli: "npx --no-install sable" },
	yarn: { lock: ["yarn.lock"], install: "yarn install --frozen-lockfile", cli: "yarn exec sable" },
	bun: { lock: ["bun.lock", "bun.lockb"], install: "bun install --frozen-lockfile", cli: "bun run sable" },
}

function repository(dir) {
	for (let at = dir; ; at = dirname(at)) {
		if (existsSync(join(at, ".git"))) return at
		if (dirname(at) === at) return dir
	}
}

function workflow(pm, app, root) {
	const { install, cli } = managers[pm]
	const pkg = join(root, "package.json")
	const version = existsSync(pkg) && JSON.parse(readFileSync(pkg, "utf8")).packageManager
	const setup = [
		"      - uses: actions/setup-node@v7",
		"        with:",
		"          node-version: 22",
		"          package-manager-cache: false",
	]
	if (pm === "pnpm") {
		setup.push("      - uses: pnpm/action-setup@v6")
		if (!version?.startsWith("pnpm@")) setup.push("        with:", "          version: 10")
	}
	if (pm === "bun") setup.push("      - uses: oven-sh/setup-bun@v2")
	if (pm === "yarn") setup.push("      - run: corepack enable")
	setup.push("      - run: " + install)
	return readFileSync(new URL("./sable-update.yml", import.meta.url), "utf8")
		.replaceAll("@@SETUP@@", setup.join("\n"))
		.replaceAll("@@APP@@", JSON.stringify(app))
		.replaceAll("@@CLI@@", cli)
		.replaceAll("@@PM@@", pm)
}

export function installAutoUpdate({ project, root, dryRun = false }) {
	if (root === true) throw new Error("--root needs a directory.")
	project = realpathSync(project)
	const top = root ? realpathSync(resolve(project, root)) : repository(project)
	const path = relative(top, project)
	if (isAbsolute(path) || path.split(/[\\/]/).includes("..") || /[\r\n]|\$\{\{/.test(path))
		throw new Error("Choose the repository root containing this app.")
	const app = path.replaceAll("\\", "/") || "."
	const pkg = JSON.parse(readFileSync(join(project, "package.json"), "utf8"))
	const spec = pkg.dependencies?.["@sableui/react"] ?? pkg.devDependencies?.["@sableui/react"]
	if (!spec || LOCAL_SPEC.test(spec)) throw new Error("Run setup in the app that depends on @sableui/react from npm. Local copies stay under your control.")
	const pm = detectPackageManager(project)
	if (!Object.hasOwn(managers, pm) || !managers[pm].lock.some(file => existsSync(join(top, file))))
		throw new Error("Commit a pnpm, npm, Yarn or Bun lockfile at the repository root before enabling updates.")
	const file = join(top, ".github", "workflows", "sable-update.yml")
	for (const part of [dirname(dirname(file)), dirname(file), file]) {
		if (lstatSync(part, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("Refusing to write through a symlink: " + part)
	}
	const content = workflow(pm, app, top).replaceAll("\r\n", "\n")
	const exists = existsSync(file)
	if (exists && readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== content)
		throw new Error("A different workflow already exists at " + file + ". Your file was left unchanged.")
	if (!exists && !dryRun) {
		mkdirSync(dirname(file), { recursive: true })
		writeFileSync(file, content, { flag: "wx" })
	}
	return {
		file, app, pm, dryRun, status: exists ? "Already installed" : dryRun ? "Would create" : "Created",
		next: "Commit the workflow to the default branch. Allow Actions to open pull requests and enable squash merging and auto-merge. For downstream Actions deployments configure SABLE_UPDATE_TOKEN. See sable docs upgrading-sable.",
	}
}
