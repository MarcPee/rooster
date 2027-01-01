export const RIFFS = {
  blues: {
    wave: 'sawtooth',
    notes: [
      { frequency: 82.41, start: 0, duration: 0.55 },
      { frequency: 98, start: 0.65, duration: 0.35 },
      { frequency: 110, start: 1.05, duration: 0.35 },
      { frequency: 116.54, start: 1.45, duration: 0.55 },
      { frequency: 123.47, start: 2.1, duration: 0.35 },
      { frequency: 146.83, start: 2.55, duration: 0.55 },
      { frequency: 164.81, start: 3.2, duration: 0.8 },
      { frequency: 146.83, start: 4.1, duration: 0.35 },
      { frequency: 123.47, start: 4.55, duration: 0.35 },
      { frequency: 110, start: 5, duration: 0.55 },
      { frequency: 98, start: 5.65, duration: 0.35 },
      { frequency: 82.41, start: 6.1, duration: 1.4 }
    ]
  },
  rock: {
    wave: 'square',
    notes: [
      { frequency: 82.41, start: 0, duration: 0.22 },
      { frequency: 82.41, start: 0.28, duration: 0.22 },
      { frequency: 98, start: 0.56, duration: 0.22 },
      { frequency: 110, start: 0.84, duration: 0.22 },
      { frequency: 82.41, start: 1.12, duration: 0.22 },
      { frequency: 146.83, start: 1.4, duration: 0.22 },
      { frequency: 123.47, start: 1.68, duration: 0.22 },
      { frequency: 110, start: 1.96, duration: 0.22 },
      { frequency: 98, start: 2.24, duration: 0.22 },
      { frequency: 82.41, start: 2.52, duration: 0.22 },
      { frequency: 73.42, start: 2.8, duration: 0.22 },
      { frequency: 61.74, start: 3.08, duration: 0.22 },
      { frequency: 82.41, start: 3.36, duration: 0.22 },
      { frequency: 98, start: 3.64, duration: 0.22 },
      { frequency: 110, start: 3.92, duration: 0.22 },
      { frequency: 123.47, start: 4.2, duration: 0.22 },
      { frequency: 146.83, start: 4.48, duration: 0.22 },
      { frequency: 164.81, start: 4.76, duration: 0.7 }
    ]
  },
  soul: {
    wave: 'triangle',
    notes: [
      { frequency: 130.81, start: 0, duration: 1.2 },
      { frequency: 155.56, start: 1.35, duration: 1.2 },
      { frequency: 196, start: 2.7, duration: 1.2 },
      { frequency: 233.08, start: 4.05, duration: 0.6 },
      { frequency: 220, start: 4.8, duration: 0.6 },
      { frequency: 196, start: 5.55, duration: 1.2 },
      { frequency: 155.56, start: 6.9, duration: 1.2 },
      { frequency: 146.83, start: 8.1, duration: 0.6 },
      { frequency: 130.81, start: 8.85, duration: 1.1 }
    ]
  }
};

function getRiff(name) {
  const riff = RIFFS[name];
  if (!riff) {
    throw new RangeError(`Unknown riff: ${name}`);
  }
  return riff;
}

export function getRiffDuration(name) {
  const riff = getRiff(name);
  return Math.max(...riff.notes.map((note) => note.start + note.duration)) + 0.25;
}

export function scheduleRiff(context, name, output) {
  const riff = getRiff(name);
  const startTime = context.currentTime + 0.05;

  riff.notes.forEach((note) => {
    const start = startTime + note.start;
    const end = start + note.duration;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = note.wave || riff.wave;
    oscillator.frequency.setValueAtTime(note.frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(gain);
    gain.connect(output);
    oscillator.start(start);
    oscillator.stop(end + 0.03);
  });

  return getRiffDuration(name);
}
