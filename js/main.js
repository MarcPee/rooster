import { buildBookingMailto } from './booking.js';
import { siteContent } from './content.js';
import { initializeGalleryViewer } from './gallery.js';
import { scheduleRiff } from './riffs.js';

document.documentElement.classList.add('js');

function getContentValue(path) {
  return path.split('.').reduce((value, key) => value?.[key], siteContent);
}

document.querySelectorAll('[data-content]').forEach((element) => {
  const value = getContentValue(element.dataset.content);
  if (typeof value === 'string') {
    element.textContent = value;
  }
});

document.querySelectorAll('[data-content-alt]').forEach((element) => {
  const value = getContentValue(element.dataset.contentAlt);
  if (typeof value === 'string') {
    element.setAttribute('alt', value);
  }
});

document.querySelectorAll('[data-content-href]').forEach((element) => {
  const value = getContentValue(element.dataset.contentHref);
  if (typeof value === 'string') {
    element.setAttribute('href', value);
  }
});

initializeGalleryViewer(siteContent.gallery.viewer);

document.querySelector('[data-booking-email]').href = `mailto:${siteContent.contact.email}`;

const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const menuLabel = document.querySelector('[data-menu-label]');
const navigation = document.querySelector('[data-nav]');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) {
    setMenu(false);
  }
});

function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 24);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const revealItems = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px' });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

document.querySelector('[data-year]').textContent = new Date().getFullYear();

const bookingForm = document.querySelector('[data-booking-form]');
const formStatus = document.querySelector('[data-form-status]');

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) {
    return;
  }

  const data = new FormData(bookingForm);
  const link = buildBookingMailto({
    name: String(data.get('name')),
    email: String(data.get('email')),
    inquiry: String(data.get('inquiry')),
    message: String(data.get('message'))
  });

  formStatus.textContent = 'Opening your email app with the booking details…';
  window.location.href = link;
});

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const riffButtons = [...document.querySelectorAll('[data-riff]')];
const audioStatus = document.querySelector('[data-audio-status]');
let activeRiff = null;
let startingRiff = false;

function setRiffState(button, playing) {
  button.setAttribute('aria-pressed', String(playing));
  button.querySelector('[data-riff-label]').textContent = playing ? 'Stop riff' : 'Play a riff';
  button.closest('[data-sound-card]').classList.toggle('is-playing', playing);
}

function stopRiff() {
  if (!activeRiff) {
    return;
  }

  const current = activeRiff;
  activeRiff = null;
  window.clearTimeout(current.timer);
  setRiffState(current.button, false);
  current.context.close().catch(() => {});
}

async function toggleRiff(button) {
  if (startingRiff) {
    return;
  }

  if (activeRiff?.button === button) {
    stopRiff();
    audioStatus.textContent = 'Riff stopped. Pick another sound or play it again.';
    return;
  }

  startingRiff = true;
  stopRiff();
  let context;

  try {
    context = new AudioContextClass();
    const master = context.createGain();
    const filter = context.createBiquadFilter();

    master.gain.setValueAtTime(0.45, context.currentTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, context.currentTime);
    master.connect(filter);
    filter.connect(context.destination);

    if (context.state === 'suspended') {
      await context.resume();
    }

    const duration = scheduleRiff(context, button.dataset.riff, master);
    activeRiff = { button, context, timer: null };
    setRiffState(button, true);
    audioStatus.textContent = `Playing the ${button.dataset.riff} riff. Press stop or choose another sound.`;
    activeRiff.timer = window.setTimeout(() => {
      if (activeRiff?.button === button) {
        stopRiff();
        audioStatus.textContent = 'Riff finished. Turn it up again whenever you like.';
      }
    }, (duration + 0.1) * 1000);
  } catch {
    if (context && activeRiff?.context !== context) {
      context.close().catch(() => {});
    }
    stopRiff();
    audioStatus.textContent = 'Audio could not start in this browser. Please try another device.';
  } finally {
    startingRiff = false;
  }
}

if (AudioContextClass) {
  riffButtons.forEach((button) => {
    button.addEventListener('click', () => toggleRiff(button));
  });
} else {
  riffButtons.forEach((button) => {
    button.disabled = true;
    button.querySelector('[data-riff-label]').textContent = 'Audio unavailable';
  });
  audioStatus.textContent = 'This browser does not support synthesized audio previews.';
}

window.addEventListener('pagehide', stopRiff);
