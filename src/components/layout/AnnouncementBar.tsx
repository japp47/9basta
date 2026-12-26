import { env } from '@/config/env';
import { PREVIEW_ANNOUNCEMENT } from '@/constants/copy';
import { DROP_COPY } from '@/features/drop/copy';
import { useDropStage } from '@/features/drop/useCurrentDrop';

/** A single, static line: the one fact worth knowing before you scroll. */
export function AnnouncementBar() {
  const stage = useDropStage();
  return (
    <div className="flex min-h-9 items-center justify-center bg-ink px-4 py-2 text-center text-[13px] text-paper dark:bg-night-raised dark:text-chalk-fixed" role="region" aria-label="Announcement">
      <p>{env.isPreview ? PREVIEW_ANNOUNCEMENT : DROP_COPY[stage].announcement}</p>
    </div>
  );
}
