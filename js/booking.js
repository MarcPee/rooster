import { siteContent } from './content.js';

export const BOOKING_EMAIL = siteContent.contact.email;

export function buildBookingMailto({ name, email, inquiry, message }) {
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  const cleanInquiry = inquiry.trim();
  const cleanMessage = message.trim();
  const subject = `Rooster booking: ${cleanInquiry} — ${cleanName}`;
  const body = `Name: ${cleanName}\nEmail: ${cleanEmail}\nInquiry: ${cleanInquiry}\n\n${cleanMessage}`;

  return `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
