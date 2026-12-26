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

const SIZE = { md: 'max-w-[440px]', lg: 'max-w-[540px]' } as const;
const BLANK_DIGITS = ['a', 'b', 'c', 'd'] as const;

/**
 * The Klub card, drawn as the name slip on a school notebook. Its height comes from what is written on it, so nothing is
 * ever cut off. Until there is a number to promise, the four digits are blank boxes waiting to be filled in.
 */
export function MemberCard({ number, name, city, isFounder = false, size = 'md', className }: MemberCardProps) {
  return (
    <div data-ground="bright" className={cn('@container relative w-full -rotate-2 rounded-panel bg-ruled text-ink shadow-slip', SIZE[size], className)}>
      <div className="flex flex-col gap-[6cqw] py-[6cqw] pr-[6cqw] pl-16">
        <div className="flex h-[14cqw] items-start justify-between">
          <Wordmark size={26} label="9Basta Klub name slip" />
          {!isFounder && <Gathri size={76} mood={number ? 'happy' : 'wink'} color={BRAND.HALDI} bg={BRAND.PAPER} accent={BRAND.INK} motif={city ?? 'none'} className="h-full w-auto" />}
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Roll number</span>
          <span className="flex h-[17cqw] items-center gap-[1.6cqw] headline text-[17cqw] leading-none text-mitti tabular-nums">
            {number ? (
              formatMemberNumber(number)
            ) : (
              <>
                <span aria-hidden="true">#</span>
                {BLANK_DIGITS.map((digit) => (
                  <span key={digit} aria-hidden="true" className="h-[15cqw] w-[11cqw] rounded-sm border-2 border-dashed border-mitti bg-paper" />
                ))}
                <span className="sr-only">You get yours when you join</span>
              </>
            )}
          </span>
        </div>
        <dl className="grid grid-cols-[1.35fr_1fr] gap-[5cqw]">
          <SlipLine label="Name" value={name} />
          <SlipLine label="City" value={city ? CITIES[city].name : ''} />
        </dl>
      </div>
      {isFounder && (
        <div className="absolute -top-3 right-[4%] flex size-[104px] animate-stamp flex-col items-center justify-center gap-0.5 rounded-full border-[3px] border-mitti bg-paper/90 text-mitti">
          <span className="font-dev text-lg leading-none" lang="hi">
            संस्थापक
          </span>
          <span className="text-[11px] font-semibold">Founder</span>
          <span className="text-[9px] tabular-nums">
            {formatMemberNumber(1)}–{FOUNDING_MEMBER_LIMIT}
          </span>
        </div>
      )}
    </div>
  );
}

/** One handwritten line of the slip. Empty, it is just the line. */
function SlipLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-sm font-semibold">{label}</dt>
      <dd className="h-10 truncate border-b-2 border-ink/70 pr-1 font-note text-[clamp(1.5rem,7cqw,2.125rem)] leading-10 font-semibold text-pen">{value || <span className="sr-only">Not written yet</span>}</dd>
    </div>
  );
}
