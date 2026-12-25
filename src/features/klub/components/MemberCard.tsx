import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { BRAND } from '@/constants/colours';
import { CITIES, FOUNDING_MEMBER_LIMIT, type CityId } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { formatMemberNumber } from '@/lib/format';

interface MemberCardProps {
  number: number | null;
  name: string;
  city: CityId | null;
  isFounder?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}

const SIZE = {
  md: { card: 'w-full max-w-[440px] aspect-[440/277]', number: 'text-[clamp(3rem,9vw,4.75rem)]', gathri: 210 },
  lg: { card: 'w-full max-w-[520px] aspect-[520/328]', number: 'text-[clamp(3.5rem,10vw,5.75rem)]', gathri: 260 },
} as const;

/** The Klub card, drawn as the name slip on a school notebook. Before joining it shows the next free number as a promise. */
export function MemberCard({ number, name, city, isFounder = false, size = 'md', className }: MemberCardProps) {
  const s = SIZE[size];
  const cityInfo = city ? CITIES[city] : null;
  return (
    <div className={cn('relative -rotate-3 overflow-hidden rounded-panel border-[3px] border-ink bg-ruled p-3 shadow-stamp-lg', s.card, className)}>
      <div className="pointer-events-none absolute -right-6 -bottom-14 rotate-[-10deg] opacity-35" aria-hidden="true">
        <Gathri size={s.gathri} mood={number ? 'happy' : 'wink'} color={BRAND.HALDI} bg={BRAND.PAPER} accent={BRAND.PAPER} motif={city ?? 'none'} />
      </div>
      <div className="relative flex h-full flex-col justify-between rounded-md border-[1.5px] border-mitti py-3 pr-4 pl-10 sm:pr-5 sm:pl-14">
        <div className="flex items-center gap-2.5">
          <Wordmark size={22} />
          <span className="font-dev text-lg" lang="hi">
            क्लब
          </span>
          <span className="ml-auto text-[11px] font-semibold text-muted">Name slip</span>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-note text-2xl font-semibold text-pen">Roll no.</span>
          <span className={cn('font-display leading-none font-extrabold font-stretch-condensed tabular-nums text-mitti', s.number)}>{number ? formatMemberNumber(number) : '#????'}</span>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:gap-6">
          <div className="flex items-baseline gap-2 border-b-[1.5px] border-dotted border-ink/50">
            <dt className="text-xs font-semibold">Naam</dt>
            <dd className="truncate font-note text-xl leading-none font-semibold text-pen sm:text-2xl">{name || 'your name'}</dd>
          </div>
          <div className="flex items-baseline gap-2 border-b-[1.5px] border-dotted border-ink/50">
            <dt className="text-xs font-semibold">Shehar</dt>
            <dd className="truncate font-note text-xl leading-none font-semibold text-pen sm:text-2xl">{cityInfo ? cityInfo.name : 'your city'}</dd>
          </div>
        </dl>
      </div>
      {isFounder && (
        <div className="absolute top-14 right-[30%] flex size-[120px] animate-stamp flex-col items-center justify-center gap-0.5 rounded-full border-[3px] border-mitti bg-paper/70 text-mitti">
          <span className="font-dev text-xl leading-none" lang="hi">
            संस्थापक
          </span>
          <span className="text-[11px] font-semibold">Founder</span>
          <span className="tabular-nums text-[9px]">
            {formatMemberNumber(1)}–{FOUNDING_MEMBER_LIMIT}
          </span>
        </div>
      )}
    </div>
  );
}
