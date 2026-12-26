import { PageError } from '@/components/feedback/PageError';
import { NOT_FOUND_TITLE, PAGE_META } from '@/constants/meta';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({ title: NOT_FOUND_TITLE, description: PAGE_META.home.description });
  return <PageError title="Page not found" body="Yeh page basta mein nahi mila. Head back home and start from the drop." />;
}
