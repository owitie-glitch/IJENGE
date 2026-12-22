'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { RequestDraft } from '../request-draft';
import { FormField, validateRequest } from '../form-field';

function localDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function CallBookingForm({ product, whatsapp, online }: { product: string; whatsapp: string; online: boolean }) {
  const [minimumDate, setMinimumDate] = useState('');
  const [whatsAppLink, setWhatsAppLink] = useState('');

  useEffect(() => setMinimumDate(localDateValue(new Date())), []);

  function prepareRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validateRequest(form)) return;

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const material = String(data.get('product') || '').trim();
    const dateValue = String(data.get('date') || '');
    const dateLabel = new Intl.DateTimeFormat('en-KE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(`${dateValue}T00:00:00`));
    const notes = String(data.get('notes') || '').trim();
    const lines = [
      'Hello IJENGE, I’d like to book a call.',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Product or project: ${material}`,
      `Preferred day: ${dateLabel}`,
      notes ? `What I’d like to discuss: ${notes}` : '',
      'Please confirm a suitable call time.',
    ].filter(Boolean);

    setWhatsAppLink(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`);
  }

  return (
    <div className="call-booking-form-shell">
      <p className="call-booking-form-note">
        <CalendarDays aria-hidden="true" size={16} /> Choose a preferred day. Fields marked * are required.
      </p>
      <form
        noValidate
        aria-label="Request a call"
        inert={!minimumDate}
        className="call-booking-form"
        onSubmit={prepareRequest}
        onChange={() => {
          setWhatsAppLink('');
        }}
      >
        <div className="call-booking-fields">
          <FormField label="Full name" name="name" autoComplete="name" placeholder="Your name" required />
          <FormField
            label="Phone number"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+254 7xx xxx xxx"
            required
          />
          <FormField
            label="Product or project"
            wide
            name="product"
            defaultValue={product}
            placeholder="What would you like to discuss?"
            required
          />
          <FormField label="Preferred day" name="date" type="date" min={minimumDate} required />
          <FormField label="Notes" wide name="notes" placeholder="Optional details for the call" />
        </div>
        {whatsAppLink ? (
          <RequestDraft online={online} kind="call" href={whatsAppLink} />
        ) : (
          <button className="call-booking-submit" type="submit">
            PREPARE CALL REQUEST <ArrowUpRight aria-hidden="true" size={16} />
          </button>
        )}
      </form>
    </div>
  );
}
