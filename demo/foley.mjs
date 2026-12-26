import {writeFileSync} from 'node:fs';

export function makeClicks(file) {
  const rate = 48000;
  const samples = new Float64Array(rate * 10);
  let seed = 2313;
  function noise(at, length, level, cutoff, bearing = false) {
    const start = Math.round(rate * at);
    const count = Math.round(rate * length);
    let last = 0;
    for (let i = 0; i < count; i++) {
      const x = i / count;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      last += (seed / 0x80000000 - 1 - last) * cutoff;
      const env = bearing ? Math.sin(Math.PI * x) ** 2 : Math.exp(-7 * x) * Math.min(1, x * 300);
      samples[start + i] += last * level * env;
    }
  }

  noise(.06, 1.46, .19, .022, true);
  noise(2.72, .86, .43, .026, true);
  noise(6.52, 1.02, .45, .023, true);
  for (let i = 0; i < 25; i++) {
    // Invert smoothstep to click exactly when the dial rounds up a minute.
    const p = .5 - Math.sin(Math.asin(1 - 2 * (i + .5) / 25) / 3);
    const t = 3.3 + 3.22 * p;
    noise(t, .031, .39, .72);
    noise(t + .009, .06, .42, .18);
  }
  noise(7.63, .135, .9, .21);
  noise(7.666, .08, .35, .35);

  const wav = Buffer.alloc(44 + samples.length * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(wav.length - 44, 40);
  samples.forEach((value, i) => wav.writeInt16LE(Math.round(value * 31000), 44 + 2 * i));
  writeFileSync(file, wav, {flag: 'wx'});
}
