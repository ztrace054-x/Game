export const defaults = {
  quality: 1,
  sensitivity: 50,
  master: 65,
  music: 45,
  effects: 65,
  mute: false,
};
export function settings() {
  try {
    const o = JSON.parse(localStorage.dominionOptions);
    if (
      [0, 1, 2].includes(o.quality) &&
      typeof o.mute === "boolean" &&
      [o.master, o.sensitivity, o.music, o.effects].every(
        (n) => Number.isInteger(n) && n >= 0 && n <= 100,
      )
    )
      return o as typeof defaults;
  } catch {}
  return { ...defaults };
}
export const options = settings();
let ctx: AudioContext | undefined;
export function sound(
  f = 520,
  length = 0.09,
  music = false,
  type: OscillatorType = "sine",
) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    if (options.mute) return;
    const osc = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    osc.frequency.value = f;
    osc.type = type;
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(
      options.master *
        (music ? options.music : options.effects) *
        (music ? 0.000012 : 0.000035),
      t + length * 0.1,
    );
    g.gain.exponentialRampToValueAtTime(0.00001, t + length);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(t + length);
  } catch {}
}
