import { useEffect } from 'react';
import type { PageMeta } from '@/constants/meta';

/** Keeps the tab title and description right while someone moves between pages. Link previews read the built HTML instead. */
export function usePageMeta({ title, description }: Pick<PageMeta, 'title' | 'description'>): void {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
