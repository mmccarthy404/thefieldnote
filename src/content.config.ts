import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The only tags a post may use, so they stay few enough to be useful. Tag the
// subject, not the kind of post (no `how-to`). There is no `databricks` tag:
// that is what the blog is about, so tag the area instead. Add one only when
// about three posts will share it. Lowercase letters, numbers and single
// hyphens, because each tag is also a URL.
const TAGS = [
	'aws',
	'cost',
	'genie',
	'networking',
	'security',
	'streaming',
	'terraform',
	'unity-catalog',
] as const;
const MAX_TAGS = 3;

// Search results cut a longer description off.
const MAX_DESCRIPTION = 155;

// Conventional frontmatter field names, so posts stay portable to any other
// generator. No issue or series number field — numbered posts were considered
// and rejected.
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z
				.string()
				.max(MAX_DESCRIPTION, {
					error: (issue) =>
						`${String(issue.input).length} characters; the limit is ${MAX_DESCRIPTION}.`,
				}),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.enum(TAGS)).max(MAX_TAGS).default([]),
			draft: z.boolean().default(false),
			heroImage: image().optional(),
			/** For posts cross-posted elsewhere. */
			canonicalUrl: z.url().optional(),
		}),
});

// Pieces on other sites that the author wrote or is quoted in. Links only: the text lives with
// its publisher and is never copied here.
const elsewhere = defineCollection({
	loader: file('./src/content/elsewhere.yaml'),
	schema: z.object({
		title: z.string(),
		url: z.url(),
		outlet: z.string(),
		pubDate: z.coerce.date(),
		coauthors: z.array(z.string()).default([]),
	}),
});

export const collections = { blog, elsewhere };
