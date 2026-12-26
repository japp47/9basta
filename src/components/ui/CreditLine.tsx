import { LICENCES, type PhotoCredit } from '@/constants/licences';

interface CreditLineProps {
  credit: Omit<PhotoCredit, 'id'>;
  linkClassName: string;
}

/** What the photo shows, who took it, and its licence, each with its link. */
export function CreditLine({ credit: { what, by, byUrl, page, licence }, linkClassName }: CreditLineProps) {
  const name = <bdi>{by}</bdi>;
  return (
    <>
      <a href={page} target="_blank" rel="noopener noreferrer" className={linkClassName}>
        {what}
      </a>{' '}
      by{' '}
      {byUrl ? (
        <a href={byUrl} target="_blank" rel="noopener noreferrer" className={linkClassName}>
          {name}
        </a>
      ) : (
        name
      )}
      ,{' '}
      <a href={LICENCES[licence].url} target="_blank" rel="noopener noreferrer license" className={linkClassName}>
        {LICENCES[licence].name}
      </a>
    </>
  );
}
