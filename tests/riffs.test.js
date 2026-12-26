import test from 'node:test';
import assert from 'node:assert/strict';
import { RIFFS, getRiffDuration, scheduleRiff } from '../js/riffs.js';

test('all riffs contain valid, ordered notes and positive durations', () => {
  for (const [name, riff] of Object.entries(RIFFS)) {
    assert.ok(riff.notes.length > 0, name);
    assert.ok(getRiffDuration(name) > 0, name);

    riff.notes.forEach((note, index) => {
      assert.ok(note.frequency > 0, `${name} frequency`);
      assert.ok(note.start >= 0, `${name} start`);
      assert.ok(note.duration > 0, `${name} duration`);
      if (index > 0) {
        assert.ok(note.start >= riff.notes[index - 1].start, `${name} note order`);
      }
    });
  }
});

test('riff duration includes the final note and release tail', () => {
  const finalNoteEnd = Math.max(...RIFFS.blues.notes.map((note) => note.start + note.duration));
  assert.equal(getRiffDuration('blues'), finalNoteEnd + 0.25);
});

test('unknown riffs are rejected', () => {
  assert.throws(() => getRiffDuration('unknown'), RangeError);
  assert.throws(() => scheduleRiff({}, 'unknown', {}), RangeError);
});

test('schedules every note with a connected oscillator and gain', () => {
  const oscillators = [];
  const gains = [];
  const output = {};
  const context = {
    currentTime: 10,
    createOscillator() {
      const oscillator = {
        frequency: { setValueAtTime(value, time) { this.value = value; this.time = time; } },
        connect(target) { this.target = target; },
        start(time) { this.startTime = time; },
        stop(time) { this.stopTime = time; }
      };
      oscillators.push(oscillator);
      return oscillator;
    },
    createGain() {
      const gain = {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect(target) { this.target = target; }
      };
      gains.push(gain);
      return gain;
    }
  };

  const duration = scheduleRiff(context, 'rock', output);

  assert.equal(duration, getRiffDuration('rock'));
  assert.equal(oscillators.length, RIFFS.rock.notes.length);
  assert.equal(gains.length, RIFFS.rock.notes.length);
  assert.equal(oscillators[0].startTime, 10.05);
  assert.equal(oscillators[0].target, gains[0]);
  assert.equal(gains[0].target, output);
  assert.ok(oscillators.every((oscillator) => oscillator.stopTime > oscillator.startTime));
});
