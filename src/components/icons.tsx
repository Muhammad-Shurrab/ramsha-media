import {
  BehanceLogoIcon, BrowsersIcon, CardsThreeIcon, FacebookLogoIcon, FilmSlateIcon, type Icon, ImageSquareIcon, InstagramLogoIcon,
  LinkedinLogoIcon, MegaphoneSimpleIcon, SnapchatLogoIcon, TelegramLogoIcon, TiktokLogoIcon, XLogoIcon, YoutubeLogoIcon,
} from '@phosphor-icons/react';
import type { ServiceKind, SocialKey } from '@/lib/types';

export const KIND_ICON: Record<ServiceKind, Icon> = {
  video: FilmSlateIcon,
  posts: ImageSquareIcon,
  carousel: CardsThreeIcon,
  web: BrowsersIcon,
  promo: MegaphoneSimpleIcon,
};

export const SOCIALS: Record<SocialKey, { label: string; Icon: Icon }> = {
  instagram: { label: 'إنستغرام', Icon: InstagramLogoIcon },
  facebook: { label: 'فيسبوك', Icon: FacebookLogoIcon },
  tiktok: { label: 'تيك توك', Icon: TiktokLogoIcon },
  youtube: { label: 'يوتيوب', Icon: YoutubeLogoIcon },
  snapchat: { label: 'سناب شات', Icon: SnapchatLogoIcon },
  x: { label: 'إكس', Icon: XLogoIcon },
  linkedin: { label: 'لينكدإن', Icon: LinkedinLogoIcon },
  behance: { label: 'بيهانس', Icon: BehanceLogoIcon },
  telegram: { label: 'تيليجرام', Icon: TelegramLogoIcon },
};
