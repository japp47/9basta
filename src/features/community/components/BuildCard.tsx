import { BagIllustration } from '@/components/brand/BagIllustration';
import { BAG_COLOURS, CITIES } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { formatCount, formatMemberNumber } from '@/lib/format';
import type { CommunityBuild } from '../schemas';

interface BuildCardProps {
  build: CommunityBuild;
  onUpvote?: (id: string) => void;
  canUpvote: boolean;
}

/** A member's build. The upvote is a toggle-style button that can only be pressed once. */
export function BuildCard({ build, onUpvote, canUpvote }: BuildCardProps) {
  const city = CITIES[build.city];
  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-line bg-paper transition-transform duration-300 hover:-translate-y-0.5">
      <div className="relative flex h-[250px] items-center justify-center" style={{ background: BAG_COLOURS[build.colour].stage }}>
        <BagIllustration size={200} colour={build.colour} patch={build.patch} name={build.name} showTag />
        {build.madeInDrop && <span className="absolute top-3 left-3 rounded-full bg-ink px-2.5 py-1 tabular-nums text-[11px] text-paper">Made in Drop {build.madeInDrop}</span>}
      </div>
      <div className="flex items-end justify-between gap-3 px-4 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-[15px] font-semibold">{build.title}</h3>
          <p className="text-sm text-muted">
            {build.author.name} <span className="tabular-nums">{formatMemberNumber(build.author.number)}</span>, {city.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUpvote?.(build.id)}
          disabled={!canUpvote || build.hasUpvoted}
          aria-pressed={build.hasUpvoted}
          aria-label={`Upvote ${build.title}, ${formatCount(build.upvotes)} upvotes`}
          className={cn(
            'flex h-10 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-3.5 tabular-nums text-sm transition-[transform,background-color] hover:-translate-y-0.5 active:translate-y-0 disabled:hover:translate-y-0',
            build.hasUpvoted ? 'border-mitti bg-mitti text-paper' : 'border-ink text-ink',
            !canUpvote && !build.hasUpvoted && 'opacity-70',
          )}
        >
          <span aria-hidden="true">▲</span>
          {formatCount(build.upvotes)}
        </button>
      </div>
    </article>
  );
}
