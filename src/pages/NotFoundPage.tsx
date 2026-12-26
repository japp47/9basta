import { NOT_FOUND_TITLE, PAGE_META } from '@/constants/meta';
import { LostProperty } from '@/features/belongings/LostProperty';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({ title: NOT_FOUND_TITLE, description: PAGE_META.home.description });
  return <LostProperty />;
}
