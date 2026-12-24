import { useEffect } from 'react';
import { useSite } from '@/data/SiteProvider';

export function usePageMeta(title?: string, description?: string): void {
  const { settings } = useSite();
  const fullTitle = title ? `${title} | ${settings.brandName}` : settings.seoTitle;
  const text = description || settings.seoDescription;
  useEffect(() => {
    document.title = fullTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', text);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', fullTitle);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', text);
  }, [fullTitle, text]);
}
