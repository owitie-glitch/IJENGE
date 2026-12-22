'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export function RequestDraft({ href, kind, online }: { online: boolean; href: string; kind: 'quote' | 'call' }) {
  const [delivery, setDelivery] = useState<'ready' | 'sending' | 'received' | 'failed'>('ready');
  async function submit() {
    const form = link.current?.closest('form');
    if (!form || !form.checkValidity()) return;
    const fields = Object.fromEntries(new FormData(form));
    setDelivery('sending');
    try {
      const res = await fetch('/api/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, fields }),
      });
      setDelivery(res.ok ? 'received' : 'failed');
    } catch { setDelivery('failed'); }
  }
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
      {online && (
        <div className="online-enquiry" aria-live="polite">
          {delivery === 'received' ? <p>IJENGE received your request. There’s no need to send it again.</p> : (
            <>
              <p>Prefer to skip WhatsApp? Send the details above directly to the IJENGE team for follow-up.</p>
              <button type="button" className="button button-dark" onClick={submit} disabled={delivery === 'sending'}>
                {delivery === 'sending' ? 'Sending…' : 'Submit directly to IJENGE'} <ArrowUpRight size={16} aria-hidden="true" />
              </button>
              {delivery === 'failed' && <p>We couldn't confirm delivery. Try again or use WhatsApp.</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
