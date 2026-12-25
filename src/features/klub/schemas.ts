import { z } from 'zod';
import { BAG_COLOUR_IDS, CITY_IDS } from '@/constants/catalog';

export const NAME_MIN = 2;
export const NAME_MAX = 16;
/** Letters (any script), numbers, spaces and . _ @ - only. */
const NAME_PATTERN = /^[\p{L}\p{N} ._@-]+$/u;

export const JoinRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(NAME_MIN, `Use at least ${NAME_MIN} characters.`)
    .max(NAME_MAX, `Keep it to ${NAME_MAX} characters.`)
    .regex(NAME_PATTERN, 'Use letters, numbers, spaces, or . _ @ -'),
  city: z.enum(CITY_IDS),
});
export type JoinRequest = z.infer<typeof JoinRequestSchema>;

export const MemberSchema = z.object({
  number: z.number().int().positive(),
  name: z.string(),
  city: z.enum(CITY_IDS),
  isFounder: z.boolean(),
});
export type Member = z.infer<typeof MemberSchema>;

/** GET /klub/members/me: a visitor who has not joined is a normal answer, not an error, so it is 200 with null. */
export const SessionSchema = z.object({ member: MemberSchema.nullable() });

export const KlubStatsSchema = z.object({
  members: z.number().int().nonnegative(),
  chapters: z.number().int().nonnegative(),
  foundingLeft: z.number().int().nonnegative(),
});
export type KlubStats = z.infer<typeof KlubStatsSchema>;

export const VoteOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
  dev: z.string(),
  colour: z.enum(BAG_COLOUR_IDS),
  bar: z.enum(['neel', 'mitti', 'ink', 'haldi']),
  votes: z.number().int().nonnegative(),
});

export const VoteSchema = z.object({
  id: z.string(),
  title: z.string(),
  question: z.string(),
  closesLabel: z.string(),
  options: z.array(VoteOptionSchema).min(2),
  /** The option this member voted for; null before voting or when not a member. */
  myBallot: z.string().nullable(),
});
export type Vote = z.infer<typeof VoteSchema>;
export type VoteOption = z.infer<typeof VoteOptionSchema>;

export const ChapterSchema = z.object({
  city: z.enum(CITY_IDS),
  members: z.number().int().nonnegative(),
  nextMeetup: z.string().nullable(),
});

export const FormingCitySchema = z.object({
  id: z.string(),
  name: z.string(),
  dev: z.string(),
  members: z.number().int().nonnegative(),
  target: z.number().int().positive(),
  hasBacked: z.boolean(),
});

export const ChaptersSchema = z.object({
  chapters: z.array(ChapterSchema),
  forming: z.array(FormingCitySchema),
});
export type Chapters = z.infer<typeof ChaptersSchema>;
export type FormingCity = z.infer<typeof FormingCitySchema>;

/** The six Klub formats. Each one earns its own phidget, which can only be earned by turning up. */
export const MEETUP_FORMAT_IDS = ['baithak', 'quest', 'mistri', 'walk', 'raat', 'campus'] as const;
export type MeetupFormat = (typeof MEETUP_FORMAT_IDS)[number];

export const MeetupSchema = z.object({
  id: z.string(),
  format: z.enum(MEETUP_FORMAT_IDS),
  title: z.string(),
  city: z.enum(CITY_IDS),
  startsAt: z.iso.datetime({ offset: true }),
  /** District only. The exact meeting point is shared in the chapter's WhatsApp group, never on the open web. */
  area: z.string(),
  spots: z.number().int().positive(),
  going: z.number().int().nonnegative(),
  /** Whether this member has a spot; false for visitors. */
  isGoing: z.boolean(),
});
export type Meetup = z.infer<typeof MeetupSchema>;

export const MeetupsSchema = z.object({ meetups: z.array(MeetupSchema) });
export type Meetups = z.infer<typeof MeetupsSchema>;

const PHONE_PATTERN = /^(\+91[\s-]?)?[6-9]\d{9}$/;

export const SubscribeRequestSchema = z.object({
  contact: z
    .string()
    .trim()
    .refine((value) => z.email().safeParse(value).success || PHONE_PATTERN.test(value.replace(/\s/g, '')), {
      message: 'Enter an email, or a 10-digit WhatsApp number.',
    }),
});
export type SubscribeRequest = z.infer<typeof SubscribeRequestSchema>;

export const OkSchema = z.object({ ok: z.literal(true) });
