import { ANNOUNCEMENT } from '@/constants/copy';

/** A single, static line: the one fact worth knowing before you scroll. */
export function AnnouncementBar() {
  return (
    <div className="flex min-h-9 items-center justify-center bg-ink px-4 py-2 text-center text-[13px] text-paper" role="region" aria-label="Announcement">
      <p>{ANNOUNCEMENT}</p>
    </div>
  );
}
