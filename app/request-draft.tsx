'use client';

import { useEffect, useId, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function RequestDraft({ href, kind }: { href: string; kind: 'quote' | 'call' }) {
  const instructions = useId();
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    link.current?.focus({ preventScroll: true });
    link.current?.parentElement?.scrollIntoView({ block: 'nearest' });
  }, [href]);

  return (
    <div className="form-feedback">
      <p id={instructions}>
        Your {kind === 'call' ? 'call' : 'quote'} request is ready. WhatsApp opens in a new tab. Review your
        details and press Send to share them with IJENGE.
      </p>
      <a
        ref={link}
        className={kind === 'call' ? 'call-booking-whatsapp' : 'button button-orange'}
        href={href}
        aria-describedby={instructions}
        target="_blank"
        rel="noreferrer"
      >
        {kind === 'call' ? 'SEND REQUEST ON WHATSAPP' : 'OPEN QUOTE IN WHATSAPP'}
        <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    </div>
  );
}
