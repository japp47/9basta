import { BagIllustration } from '@/components/brand/BagIllustration';
import { CityTag } from '@/components/brand/CityTag';
import { Gathri } from '@/components/brand/Gathri';
import { JaaliIllustration } from '@/components/brand/JaaliIllustration';
import { BRAND } from '@/constants/colours';
import { CITIES } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { bagStill } from '../bagStills';
import type { ProductVisual as Visual } from '../schemas';

/** The drawings have air above and below the bag. The pictures don't. */
const STILL_SCALE = 1.12;
const POD_TONE = { ink: 'bg-ink', mitti: 'bg-mitti' } as const;
const TAG_TILT = ['-rotate-[8deg]', 'mt-7', 'rotate-[7deg]'] as const;

/** Draws a catalogue item from data. One case per visual kind. */
export function ProductVisual({ visual, size }: { visual: Visual; size: number }) {
  const still = bagStill(visual);
  if (still) return <img src={still.src} width={still.width} height={still.height} alt="" loading="lazy" decoding="async" draggable={false} style={{ height: size * STILL_SCALE }} className="w-auto max-w-none drop-shadow-[0_18px_16px_rgb(28_23_20/.28)]" />;
  switch (visual.kind) {
    case 'bag':
      return <BagIllustration size={size} colour={visual.colour} patch={visual.patch} showTag={visual.showTag} />;
    case 'jaali':
      return <JaaliIllustration size={size} colour={visual.colour} charms={visual.charms} />;
    case 'pod':
      return (
        <div className={cn('relative h-[140px] w-[210px] -rotate-6 rounded-[34px] shadow-[inset_0_-10px_0_rgb(0_0_0/0.12)]', POD_TONE[visual.tone])}>
          <div className="absolute inset-x-[22px] top-[22px] h-1 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.45)_0_3px,transparent_3px_6px)]" />
          <div className="absolute top-2.5 right-[18px]">
            <Gathri size={34} color={BRAND.MUTED_ON_DARK} bg={visual.tone === 'ink' ? BRAND.INK : BRAND.MITTI} />
          </div>
          <span className="absolute bottom-4 left-6 font-display tracking-tight text-3xl leading-none font-semibold text-paper opacity-85">{visual.label}</span>
        </div>
      );
    case 'patch': {
      const city = CITIES[visual.city];
      return (
        <div className="flex size-[170px] rotate-[5deg] items-center justify-center rounded-[26px] shadow-[0_0_0_6px_var(--color-paper),0_0_0_7.5px_var(--color-line-strong)]" style={{ background: city.patchBg }}>
          <Gathri size={130} color={city.patchFg} bg={city.patchBg} motif={city.id} />
        </div>
      );
    }
    case 'tags':
      return (
        <div className="flex items-start gap-3.5">
          {visual.cities.map((cityId, index) => (
            <CityTag key={cityId} city={CITIES[cityId]} width={76} showDev className={TAG_TILT[index % TAG_TILT.length]} />
          ))}
        </div>
      );
    case 'pull':
      return (
        <div className="flex flex-col items-center">
          <div className="relative z-10 -mb-3 size-[30px] rounded-full border-[6px] border-pewter" />
          <Gathri size={160} color={BRAND.MUTED_ON_DARK} bg={BRAND.CHALK} />
        </div>
      );
  }
}
