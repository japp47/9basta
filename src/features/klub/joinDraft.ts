import { z } from 'zod';
import { NAME_MAX } from './schemas';

/** A name typed on the home page, carried to the Klub's join form in router state so it never shows up in the address bar. */
const JoinDraftSchema = z.object({ joinName: z.string().max(NAME_MAX) });
export type JoinDraft = z.infer<typeof JoinDraftSchema>;

export function toJoinDraft(name: string): JoinDraft {
  return { joinName: name.trim().slice(0, NAME_MAX) };
}

/** Router state can be anything, so a draft that doesn't fit is simply an empty name. */
export function readJoinDraft(state: unknown): string {
  const draft = JoinDraftSchema.safeParse(state);
  return draft.success ? draft.data.joinName : '';
}
