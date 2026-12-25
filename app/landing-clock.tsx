'use client';

import { useEffect, useState } from 'react';
import '@fontsource/big-shoulders-stencil-display/latin-900';
import '@fontsource/norican/latin-400.css';
import styles from './landing-clock.module.css';

const nairobi = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi',
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function LandingClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    function tick() {
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(tick, 1000 - current.getMilliseconds());
    }
    function syncClock() {
      window.clearTimeout(timer);
      if (!document.hidden) tick();
    }
    syncClock();
    document.addEventListener('visibilitychange', syncClock);
    window.addEventListener('pageshow', syncClock);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', syncClock);
      window.removeEventListener('pageshow', syncClock);
    };
  }, []);

  const parts = now ? nairobi.formatToParts(now) : [];
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)?.value;
  const date = now ? `${value('day')} ${value('month')?.slice(0, 3)} ${value('year')}` : '–– ––– ––––';
  const units = [
    ['Day', value('day')],
    ['Hours', value('hour')],
    ['Minutes', value('minute')],
    ['Seconds', value('second')],
  ];

  return (
    <div className={styles.clock}>
      {now && (
        <time className="sr-only" dateTime={now.toISOString()}>
          Nairobi time, {nairobi.format(now)}
        </time>
      )}
      <div className={styles.compact} aria-hidden="true">
        <span>{date}</span>
        <strong>{units.slice(1).map(([, number]) => number ?? '––').join(':')}</strong>
      </div>
      <div className={styles.face} aria-hidden="true">
        <div className={styles.caption}>
          <span>Nairobi<span className={styles.zone}> · EAT</span></span>
          <span>{value('weekday')}</span>
        </div>
        <div className={styles.month}>{value('month')} {value('year')}</div>
        <div className={styles.digits}>
          {units.map(([label, number]) => (
            <div key={label}>
              <span>{label}</span>
              {number ?? '––'}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
