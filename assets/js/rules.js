// The rules behind the demos. Pure functions, so they can be tested in Node.

// Angle at b, in degrees, from three [x, y] points. Same maths as FitForm's calculate_angle().
export function angleAt(a, b, c) {
  const r = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(a[1] - b[1], a[0] - b[0]);
  const deg = Math.abs(r * 180 / Math.PI);
  return deg > 180 ? 360 - deg : deg;
}

// Thresholds from FitForm's Experimentation.py. `ready` arms the rep, `done` counts it.
export const EXERCISES = {
  curl: { joint: 'elbow', ready: a => a > 160, done: a => a < 30, stages: ['down', 'up'], min: 20, max: 175, start: 170 },
  press: { joint: 'shoulder', ready: a => a <= 109, done: a => a > 169, stages: ['down', 'up'], min: 60, max: 178, start: 90 },
  squat: { joint: 'knee', ready: a => a > 150, done: a => a < 130, stages: ['up', 'down'], min: 60, max: 178, start: 172 },
};

export const newSet = () => ({ stage: null, reps: 0 });

export function step(state, exercise, angle) {
  const e = EXERCISES[exercise], [armed, finished] = e.stages;
  if (e.ready(angle)) return { stage: armed, reps: state.reps };
  if (e.done(angle) && state.stage === armed) return { stage: finished, reps: state.reps + 1 };
  return state;
}

// FitandFine's label confidence tiers (scan.py): 0.90 and 0.70.
export function labelTier(score) {
  if (score >= 90) return 'high';
  return score >= 70 ? 'review' : 'verify';
}

// SafeSense: the buzzer, LCD and SMS never depend on Wi-Fi.
export const TRIP = 400;
export function alerts(reading, wifiUp) {
  const on = reading >= TRIP;
  return { buzzer: on, lcd: on, sms: on, wifi: on && wifiUp };
}

// The scheduling portal: two shifts clash only when they share time. Touching ends don't count, so back-to-back shifts pass.
// `touching` is the mistake the case study shows: <= instead of <, which refuses every back-to-back pair.
export function clash(a, b, touching = false) {
  if (a.day !== b.day) return false;
  return touching ? a.from <= b.to && b.from <= a.to : a.from < b.to && b.from < a.to;
}
export const hours = shifts => shifts.reduce((n, s) => n + (s.to - s.from), 0);
// Can this shift be booked? `free` lists when the person is available, `booked` what they already have.
export function book(shift, free, booked, touching = false) {
  const other = booked.find(b => clash(shift, b, touching));
  if (other) return { ok: false, why: 'overlap', other };
  if (!free.some(f => f.day === shift.day && f.from <= shift.from && shift.to <= f.to)) return { ok: false, why: 'away' };
  return { ok: true };
}
