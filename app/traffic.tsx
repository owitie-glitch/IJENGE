'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export function track(product?: string) {
  if (!document.querySelector('[data-traffic]') || /^\/(admin|owner)(\/|$)/.test(location.pathname)) return;
  void fetch('/api/traffic', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product }),
    keepalive: true,
  }).catch(() => {});
}

export function Traffic() {
  const path = usePathname();
  const last = useRef('');
  useEffect(() => {
    if (path && path !== last.current) {
      last.current = path;
      track();
    }
  }, [path]);
  return <span hidden data-traffic />;
}
