import { cn } from '@/lib/cn';
import { PROPS } from './props';

/** A real plaster wall, the lower half painted darker. Black and white, like every place on the site. */
export function SchoolWall({ className }: { className?: string }) {
  const { src, width, height } = PROPS.wall;
  return (
    <span aria-hidden="true" className={cn('absolute inset-0 -z-2 overflow-hidden bg-night', className)}>
      <img src={src} width={width} height={height} alt="" decoding="async" className="size-full max-w-none object-cover object-bottom" />
      <span className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_34%,transparent_30%,rgb(0_0_0/.62))]" />
    </span>
  );
}

/** One steel hook, screwed to the wall. */
export function WallHook({ className }: { className?: string }) {
  const { src, width, height } = PROPS.hook;
  return <img src={src} width={width} height={height} alt="" draggable={false} className={cn('h-auto max-w-none drop-shadow-[10px_14px_8px_rgb(0_0_0/.55)]', className)} />;
}
