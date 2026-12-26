import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Conventional frontmatter field names, so posts stay portable to any other
// generator. No issue or series number field — numbered posts were considered
// and rejected.
const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
				'Tags must use lowercase letters, numbers, and single hyphens.')).default([]),
			draft: z.boolean().default(false),
			heroImage: image().optional(),
			/** For posts cross-posted elsewhere. */
			canonicalUrl: z.url().optional(),
		}),
});

// Articles the author published on other sites. Links only: the text lives with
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
