import { z } from 'zod';

export const ReferenceSchema = z.strictObject({
  title: z.string().min(1),

  authors: z.array(z.string()),

  publicationYear: z.number()
    .int()
    .nullable(),

  publisherOrWebsite: z.string()
    .nullable(),

  url: z.url().nullable(),

  sourceType: z.enum([
    "book",
    "website",
    "journal",
    "video",
    "other"
  ])
});

export type ReferenceSchema = z.infer<typeof ReferenceSchema>;