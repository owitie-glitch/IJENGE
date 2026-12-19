'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, MessageCircle } from 'lucide-react';
import { company } from '../company';

function localDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function CallBookingForm({ product }: { product: string }) {
  const [minimumDate, setMinimumDate] = useState('');
  const [whatsAppLink, setWhatsAppLink] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => setMinimumDate(localDateValue(new Date())), []);

  function prepareRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const material = String(data.get('product') || '').trim();
    const dateValue = String(data.get('date') || '');
    const dateLabel = new Intl.DateTimeFormat('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${dateValue}T00:00:00`));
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

    setWhatsAppLink(`https://wa.me/${company.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`);
    setFeedback('Your call request is ready. Send it on WhatsApp and IJENGE will confirm a suitable time.');
  }

  return <div className="call-booking-form-shell">
    <p className="call-booking-form-note"><CalendarDays size={16}/> Pick a preferred day. A specific time will be confirmed with you.</p>
    <form className="call-booking-form" onSubmit={prepareRequest} onChange={() => { setWhatsAppLink(''); setFeedback(''); }}>
      <div className="call-booking-fields">
        <label>FULL NAME *<input name="name" autoComplete="name" placeholder="Your name" required/></label>
        <label>PHONE NUMBER *<input name="phone" type="tel" autoComplete="tel" placeholder="+254 7xx xxx xxx" required/></label>
        <label className="call-booking-wide">PRODUCT OR PROJECT *<input name="product" defaultValue={product} placeholder="What would you like to discuss?" required/></label>
        <label>PREFERRED DAY *<input name="date" type="date" min={minimumDate} required/></label>
        <label className="call-booking-wide">NOTES<input name="notes" placeholder="Optional details for the call"/></label>
      </div>
      <button className="call-booking-submit" type="submit">PREPARE CALL REQUEST <ArrowUpRight size={16}/></button>
      {feedback && <p className="call-booking-feedback" role="status">{feedback}</p>}
      {whatsAppLink && <a className="call-booking-whatsapp" href={whatsAppLink} target="_blank" rel="noreferrer">SEND REQUEST ON WHATSAPP <MessageCircle size={16}/></a>}
    </form>
  </div>;
}
