// Bunyi KATA KILAT — semua suara dibuat dengan WebAudio, tanpa file.
// Tidak ada permintaan jaringan: bunyi disintesis di tempat.
let ctx = null;
let bisu = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function nada(freq, mulai, durasi, tipe, volume) {
  if (bisu) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = tipe || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume || 0.08, ac.currentTime + mulai);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + mulai + durasi);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + mulai);
  osc.stop(ac.currentTime + mulai + durasi + 0.02);
}

export const bunyi = {
  klik() { nada(660, 0, 0.06, 'triangle', 0.05); },
  benar() { nada(523, 0, 0.1, 'sine', 0.09); nada(784, 0.09, 0.16, 'sine', 0.09); },
  emas() { nada(523, 0, 0.09, 'sine', 0.09); nada(659, 0.08, 0.09, 'sine', 0.09); nada(880, 0.16, 0.2, 'sine', 0.1); },
  salah() { nada(180, 0, 0.18, 'sawtooth', 0.05); },
  detik() { nada(880, 0, 0.05, 'square', 0.03); },
  selesai() { nada(392, 0, 0.12, 'sine', 0.09); nada(523, 0.11, 0.12, 'sine', 0.09); nada(659, 0.22, 0.2, 'sine', 0.09); },
  setBisu(v) { bisu = v; },
  isBisu() { return bisu; },
};
