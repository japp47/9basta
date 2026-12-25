import { Link, type LinkProps } from 'react-router';
import { cn } from '@/lib/cn';

/** The one inline link look: an underline that draws in on hover. */
export function TextLink({ className, ...rest }: LinkProps) {
  return (
    <Link
      className={cn(
        'relative inline-flex pb-1 text-sm font-semibold text-ink no-underline',
        'after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:bg-ink after:transition-transform after:duration-200',
        'hover:after:scale-x-0 hover:after:origin-right',
        typeof className === 'string' ? className : undefined,
      )}
      {...rest}
    />
  );
}
