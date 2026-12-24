import { ArrowLeftIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useContact, useSite } from '@/data/SiteProvider';
import type { Question } from '@/lib/types';
import { questionnaireMessage, whatsappLink } from '@/lib/whatsapp';

interface ActionLinkProps {
  to: string;
  children: ReactNode;
  tone?: 'primary' | 'quiet';
  size?: 'md' | 'sm';
  className?: string;
}

export function ActionLink({ to, children, tone = 'primary', size = 'md', className = '' }: ActionLinkProps) {
  return (
    <Link to={to} className={`btn btn-${tone} ${size === 'sm' ? 'btn-sm' : ''} ${className}`}>
      {children}
      <ArrowLeftIcon className="icon-go" size={18} weight="bold" aria-hidden="true" />
    </Link>
  );
}

interface WhatsappButtonProps {
  /** What the visitor wants, as it should read in the message. */
  wanted?: string;
  questions?: Question[];
  children: ReactNode;
  className?: string;
}

/** Opens WhatsApp with the questionnaire already written, ready to be answered there. */
export function WhatsappButton({ wanted = 'خدمة من خدماتكم', questions = [], children, className = '' }: WhatsappButtonProps) {
  const { settings } = useSite();
  const { whatsapp, number } = useContact();
  if (!whatsapp) return null;
  const href = whatsappLink(number, questionnaireMessage(settings.brandName, wanted, questions, settings));
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`btn btn-whatsapp ${className}`}>
      <WhatsappLogoIcon size={22} weight="fill" aria-hidden="true" />
      {children}
    </a>
  );
}
