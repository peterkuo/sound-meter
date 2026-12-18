'use strict';

// Nominal microphone sensitivity only. This is neither dBA nor calibrated SPL.
function decibels(power, offset = 0) {
  return 100 + offset + 10 * Math.log10(power);
}

function createMeter() {
  let mean = 0, current = 0, maximum = 0, duration = 0;
  let fresh = true;
  return {
    resume() { fresh = true; },
    sample(buffer, seconds) {
      if (!(seconds > 0) || !buffer.length) return;
      let sum = 0;
      for (const x of buffer) sum += x * x;
      const power = sum / buffer.length;
      duration += seconds;
      // Integrate linear power, with a separate damped needle and display.
      mean += (power - mean) * seconds / duration;
      current = fresh ? power : current + (power - current) * -Math.expm1(-seconds / 0.25);
      fresh = false;
      maximum = Math.max(current, maximum);
    },
    read(offset) {
      return { duration, current: decibels(current, offset),
        average: decibels(mean, offset), maximum: decibels(maximum, offset) };
    }
  };
}

function elapsedTime(seconds) {
  const two = n => String(Math.floor(n)).padStart(2,'0');
  return (seconds >= 3600 ? two(seconds / 3600) + ':' : '') +
    two(seconds / 60 % 60) + ':' + two(seconds % 60);
}

if (typeof module !== 'undefined') module.exports = { createMeter, decibels, elapsedTime };
