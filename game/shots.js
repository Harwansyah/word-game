// Adegan panggung untuk screenshot (?shot=start|play|end).
// Menata state game jadi tampilan tetap yang mudah dibaca juri:
// start = layar judul + cara main, play = ronde berjalan, end = akhir ronde.
// Tidak dipakai saat bermain biasa (tanpa ?shot=).
import { mulberry32 } from './rack.js';
import { startGame } from './game.js';

function kocokHuruf(huruf, rng) {
  const a = huruf.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Ronde berjalan: rak dari kata PELANGI, tiga kata sudah ditemukan.
export function stagePlay(state) {
  startGame(state, mulberry32(42));
  const rng = mulberry32(42);
  const huruf = kocokHuruf('PELANGI'.split(''), rng);
  state.tiles = huruf.map((ch) => ({ ch: ch.toLowerCase(), gold: false }));
  state.tiles[2].gold = true; // Huruf Emas di tengah rak
  state.kataDitemukan = ['geli', 'angin', 'pelangi'];
  state.kataTerpanjang = 'pelangi';
  state.skor = 1240;
  state.kombo = 3;
  state.sisaDetik = 47;
  state.input = [0, 3]; // dua ubin terpilih — kata sedang disusun
  state.umpan = 'BENAR! "PELANGI" +350. Huruf Emas! x2. Kombo x3!';
  state.umpanBaik = true;
  state.layar = 'main';
  return state;
}

// Akhir ronde: skor akhir, daftar kata, rekor baru.
export function stageEnd(state) {
  state.layar = 'selesai';
  state.skor = 4860;
  state.skorTerbaik = 4860;
  state.rekorBaru = true;
  state.kataDitemukan = [
    'pelangi', 'angin', 'geli', 'bintang', 'bulan', 'hujan', 'langit', 'embun',
    'senja', 'fajar', 'kabut', 'api', 'air', 'batu',
  ];
  state.kataTerpanjang = 'pelangi';
  state.kombo = 0;
  state.sisaDetik = 0;
  state.input = [];
  return state;
}

export function stageShot(shot, state) {
  if (shot === 'play') return stagePlay(state);
  if (shot === 'end') return stageEnd(state);
  return state; // 'start' atau lainnya: layar judul biasa
}
