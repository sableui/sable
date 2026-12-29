import { Skeleton, skeletonMeta } from "@sableui/react"
import {
	Example,
	MetaFooter,
	PageHeader,
	Section,
	ledeFor,
} from "../../components/docs-ui"

import { LoadingExample } from "./examples/LoadingExample"
import loadingCode from "./examples/LoadingExample.tsx?raw"

export function SkeletonPage() {
	return (
		<>
			<PageHeader
				title="Skeleton"
				lede={ledeFor(skeletonMeta)}
			/>

			<Section
				title="Shapes"
				description="Lines, circles and media blocks."
			>
				<Example
					code={`<Skeleton className="h-4 w-40" />
<Skeleton className="size-12 rounded-full" />
<Skeleton className="h-32 w-56" />`}
				>
					<Skeleton className="h-4 w-40" />
					<Skeleton className="size-12 rounded-full" />
					<Skeleton className="h-32 w-56" />
				</Example>
			</Section>

			<Section
				title="Text lines"
				description="A few lines of different widths suggest a paragraph."
			>
				<Example>
					<div className="flex w-full max-w-sm flex-col gap-2">
						<Skeleton className="h-3 w-full" />
						<Skeleton className="h-3 w-5/6" />
						<Skeleton className="h-3 w-2/3" />
					</div>
				</Example>
			</Section>

			<Section
				title="Loading content"
				description="Switch between loading and loaded to compare row heights, text and image space. Try an empty result or retry a failed request."
			>
				<Example code={loadingCode}>
					<LoadingExample />
				</Example>
			</Section>

			<MetaFooter meta={skeletonMeta} />
		</>
	)
}
