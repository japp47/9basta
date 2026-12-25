import { z } from 'zod';
import { BAG_COLOUR_IDS, CITY_IDS, PATCH_IDS } from '@/constants/catalog';

export const BUILD_SORTS = ['top', 'new'] as const;
export type BuildSort = (typeof BUILD_SORTS)[number];

export const BUILD_TITLE_MAX = 40;

export const CommunityBuildSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.object({ name: z.string(), number: z.number().int().positive() }),
  city: z.enum(CITY_IDS),
  colour: z.enum(BAG_COLOUR_IDS),
  patch: z.enum(PATCH_IDS),
  name: z.string(),
  upvotes: z.number().int().nonnegative(),
  hasUpvoted: z.boolean(),
  /** Set when the Klub has picked this build for a drop. */
  madeInDrop: z.string().nullable(),
});

export const CommunityBuildListSchema = z.array(CommunityBuildSchema);
export type CommunityBuild = z.infer<typeof CommunityBuildSchema>;

export const ShareBuildRequestSchema = z.object({
  title: z.string().trim().min(3, 'Give it a name of 3 letters or more.').max(BUILD_TITLE_MAX, `Keep it to ${BUILD_TITLE_MAX} characters.`),
  colour: z.enum(BAG_COLOUR_IDS),
  patch: z.enum(PATCH_IDS),
  name: z.string(),
});
export type ShareBuildRequest = z.infer<typeof ShareBuildRequestSchema>;
