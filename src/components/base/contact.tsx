import { useState } from 'react';
import { email } from '@/content/profile';
import { useHydrated } from '@/hooks/use-hydrated';

export function Contact() {
  const interactive = useHydrated();
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage('Email copied.');
    } catch {
      setMessage('Select the address and copy it manually.');
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="space-y-2">
      <h2 className="eyebrow" id="contact-title">
        Contact
      </h2>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <a
          className="inline-flex min-h-11 select-text items-center font-display text-[clamp(1.125rem,5.75vw,2.25rem)] font-semibold tracking-tight underline hover:no-underline lg:text-[min(2.65vw,2.25rem)]"
          href={'mailto:' + email}
        >
          {email}
        </a>
        {interactive && (
          <button
            className="min-h-11 border border-control px-4 font-medium hover:bg-accent"
            type="button"
            onClick={copy}
          >
            Copy email
          </button>
        )}
      </div>
      <p role="status" className="text-sm text-content-muted">
        {message}
      </p>
    </section>
  );
}
