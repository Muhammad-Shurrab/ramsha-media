import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PLACEHOLDER_EMAIL, seedContent, SOCIAL_HOME } from '@/lib/seed';
import type { SiteContent, SocialKey } from '@/lib/types';
import { getPublicBackend } from './backend';
import { isDemo } from './config';
import { toSettings } from './normalize';

const CACHE = 'ramsha.cache.v1';
const LOAD_TIMEOUT = 6000;

function cached(): SiteContent | null {
  try {
    const raw = localStorage.getItem(CACHE);
    if (!raw) return null;
    const content = JSON.parse(raw) as SiteContent;
    return { ...content, settings: toSettings(content.settings) };
  } catch {
    return null;
  }
}

interface SiteState extends SiteContent {
  ready: boolean;
  refresh: () => Promise<void>;
}

const SiteContext = createContext<SiteState | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => (isDemo ? null : cached()) ?? seedContent);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const backend = await getPublicBackend();
    const next = await backend.load();
    setContent(next);
    if (!isDemo) {
      try {
        localStorage.setItem(CACHE, JSON.stringify(next));
      } catch {
        // A full or blocked storage only costs the next visit its head start.
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), LOAD_TIMEOUT);
    refresh()
      .catch((e) => console.warn('Content could not be loaded; showing the last saved copy.', e))
      .finally(() => {
        clearTimeout(timer);
        setReady(true);
      });
    return () => clearTimeout(timer);
  }, [refresh]);

  const value = useMemo(() => ({ ...content, ready, refresh }), [content, ready, refresh]);
  return <SiteContext value={value}>{children}</SiteContext>;
}

export function useSite(): SiteState {
  const site = useContext(SiteContext);
  if (!site) throw new Error('useSite must be used inside SiteProvider');
  return site;
}

/** Contact details safe to show: stand-ins appear in demo mode only. */
export function useContact() {
  const { settings } = useSite();
  return useMemo(() => {
    const email = isDemo || settings.email !== PLACEHOLDER_EMAIL ? settings.email : '';
    const socials = (Object.entries(settings.socials) as [SocialKey, string][]).filter(
      ([key, url]) => url && (isDemo || url !== SOCIAL_HOME[key]),
    );
    // With no number saved, demo links open WhatsApp's own contact picker.
    const whatsapp = settings.showWhatsapp && (isDemo || settings.whatsapp !== '');
    return { email, socials, whatsapp, number: settings.whatsapp };
  }, [settings]);
}
