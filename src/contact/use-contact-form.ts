import { useState, type FormEvent } from 'react';

export type ContactStatus = 'idle' | 'sending' | 'sent' | 'error';

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const toEmail = import.meta.env.VITE_EMAILJS_TO_EMAIL;

// Held by the app shell, not by the printed contact sheet, so tuning away and back keeps the
// draft and the result of a send that is still in flight.
export function useContactForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<ContactStatus>('idle');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('sending');
    try {
      if (!serviceId || !templateId || !publicKey || !toEmail) {
        throw new Error('EmailJS configuration is missing.');
      }
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(
        serviceId,
        templateId,
        { from_name: email, message, to_email: toEmail },
        publicKey,
      );
      setStatus('sent');
      setEmail('');
      setMessage('');
    } catch (error) {
      console.error('Error sending email:', error);
      setStatus('error');
    }
  };

  return { email, setEmail, message, setMessage, status, submit };
}

export type ContactForm = ReturnType<typeof useContactForm>;
