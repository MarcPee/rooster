import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKING_EMAIL, buildBookingMailto } from '../js/booking.js';

test('builds a booking email with encoded subject and body', () => {
  const link = buildBookingMailto({
    name: 'Jane Doe',
    email: 'jane@venue.com',
    inquiry: 'Live show',
    message: 'Friday in Utrecht. Bring the amps!'
  });
  const [target, query] = link.split('?');
  const params = new URLSearchParams(query);

  assert.equal(target, `mailto:${BOOKING_EMAIL}`);
  assert.equal(params.get('subject'), 'Rooster booking: Live show — Jane Doe');
  assert.equal(params.get('body'), 'Name: Jane Doe\nEmail: jane@venue.com\nInquiry: Live show\n\nFriday in Utrecht. Bring the amps!');
});

test('trims fields and preserves special characters', () => {
  const link = buildBookingMailto({
    name: '  Zoë & Co  ',
    email: '  zoe@example.com  ',
    inquiry: ' Press & collaboration ',
    message: '  Hello? Yes & no.  '
  });
  const params = new URLSearchParams(link.split('?')[1]);

  assert.equal(params.get('subject'), 'Rooster booking: Press & collaboration — Zoë & Co');
  assert.match(params.get('body'), /Email: zoe@example\.com/);
  assert.match(params.get('body'), /Hello\? Yes & no\.$/);
  assert.ok(link.includes(encodeURIComponent('Zoë & Co')));
});
