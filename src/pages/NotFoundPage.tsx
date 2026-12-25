import { PageError } from '@/components/feedback/PageError';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page not found · 9Basta');
  return <PageError title="Page not found" body="Yeh page basta mein nahi mila. Head back home and start from the drop." />;
}
