import { InstagramLink } from '@/components/brand/InstagramLink';
import { cn } from '@/lib/cn';

/** After a form on a preview build. Nothing was kept, so it says where to find us instead. */
export function PreviewNote({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <p>{children}</p>
      <p className="font-normal">
        Until then, follow <InstagramLink /> on Instagram.
      </p>
    </div>
  );
}
