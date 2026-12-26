import { THINGS, type ThingId } from './things';

/** Sized by `--side`, its longest side. Decoration: whatever holds it says what it is. */
export function ThingPhoto({ id }: { id: ThingId }) {
  const { src, width, height } = THINGS[id];
  return <img src={src} width={width} height={height} alt="" decoding="async" draggable={false} className={width > height ? 'h-auto w-(--side)' : 'h-(--side) w-auto'} />;
}
