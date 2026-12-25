import { Link } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { formatMemberNumber } from '@/lib/format';
import { useMe } from '../hooks';

/** Nav pill: your Klub number once you have joined, an invitation before. */
export function KlubBadge() {
  const { data: member } = useMe();
  return (
    <Link
      to={klubSection(SECTION_IDS.KLUB_JOIN)}
      className="flex h-10 items-center gap-2 rounded-full border-[1.5px] border-ink py-1.5 pr-3.5 pl-1.5 text-ink no-underline transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-stamp"
    >
      <span className="flex size-6 items-center justify-center rounded-full bg-haldi">
        <Gathri size={16} color={BRAND.INK} bg={BRAND.HALDI} />
      </span>
      <span className="tabular-nums text-xs font-medium">{member ? `Klub ${formatMemberNumber(member.number)}` : 'Join the Klub'}</span>
    </Link>
  );
}
