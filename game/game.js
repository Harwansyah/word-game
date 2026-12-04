// Mesin game KATA KILAT — logika murni, tanpa DOM.
// Satu permainan: 90 detik, susun kata dari rak 7 huruf.
// Twist: Huruf Emas menggandakan poin kata; kata benar beruntun menaikkan
// kombo sampai x5; kata salah memutus kombo. Rak selalu bisa dimainkan.
import { buildRack, buildBag, refillRack, isKnownWord } from './rack.js';

export const DURASI_DETIK = 90;
export const RAK_JUMLAH = 7;
export const KOMBO_MAX = 5;

export function newGameState() {
  return {
    layar: 'mulai', // mulai | main | selesai
    tiles: [],
    bag: [],
    input: [], // indeks ubin yang sedang dipilih, berurutan
    kataDitemukan: [],
    skor: 0,
    kombo: 0,
    sisaDetik: DURASI_DETIK,
    umpan: '', // pesan feedback terakhir
    umpanBaik: true,
    kataTerpanjang: '',
    skorTerbaik: 0,
    rekorBaru: false,
    kataSumber: '',
  };
}

// Mulai permainan baru. rng opsional (untuk adegan deterministik).
export function startGame(state, rng) {
  const r = rng || Math.random;
  const { tiles, sumber } = buildRack(r);
  state.tiles = tiles;
  state.bag = buildBag(r);
  state.kataSumber = sumber;
  state.input = [];
  state.kataDitemukan = [];
  state.skor = 0;
  state.kombo = 0;
  state.sisaDetik = DURASI_DETIK;
  state.umpan = 'Susun kata dari rak huruf, lalu tekan Kirim!';
  state.umpanBaik = true;
  state.kataTerpanjang = '';
  state.rekorBaru = false;
  state.layar = 'main';
  return state;
}

export function kataInput(state) {
  return state.input.map((i) => state.tiles[i].ch).join('');
}

// Pilih / batalkan ubin di rak. Mengembalikan true bila berubah.
export function toggleTile(state, idx) {
  if (state.layar !== 'main') return false;
  const pos = state.input.indexOf(idx);
  if (pos >= 0) state.input.splice(pos, 1);
  else if (state.input.length < 8) state.input.push(idx);
  return true;
}

export function hapusInput(state) {
  state.input = [];
}

// Nilai satu kata: panjang x 10, kali kombo, kali 2 bila pakai Huruf Emas.
export function nilaiKata(panjang, kombo, pakaiEmas) {
  const pengali = Math.min(Math.max(kombo, 1), KOMBO_MAX);
  return panjang * 10 * pengali * (pakaiEmas ? 2 : 1);
}

// Kirim kata yang sedang disusun. Mengembalikan hasil untuk ditampilkan.
export function submitWord(state, rng) {
  const kata = kataInput(state);
  const r = rng || Math.random;
  if (kata.length < 3) {
    state.kombo = 0;
    state.umpan = 'Kata terlalu pendek — minimal 3 huruf!';
    state.umpanBaik = false;
    state.input = [];
    return { ok: false, alasan: 'pendek' };
  }
  if (state.kataDitemukan.includes(kata)) {
    state.kombo = 0;
    state.umpan = `"${kata.toUpperCase()}" sudah pernah kamu temukan!`;
    state.umpanBaik = false;
    state.input = [];
    return { ok: false, alasan: 'duplikat' };
  }
  if (!isKnownWord(kata)) {
    state.kombo = 0;
    state.umpan = `"${kata.toUpperCase()}" bukan kata yang dikenal. Coba lagi!`;
    state.umpanBaik = false;
    state.input = [];
    return { ok: false, alasan: 'tidak-dikenal' };
  }
  const pakaiEmas = state.input.some((i) => state.tiles[i].gold);
  const komboBaru = state.kombo + 1;
  const poin = nilaiKata(kata.length, komboBaru, pakaiEmas);
  state.kombo = komboBaru;
  state.skor += poin;
  state.kataDitemukan.push(kata);
  if (kata.length > state.kataTerpanjang.length) state.kataTerpanjang = kata;
  const emas = pakaiEmas ? ' Huruf Emas! x2.' : '';
  const komboTxt = komboBaru > 1 ? ` Kombo x${Math.min(komboBaru, KOMBO_MAX)}!` : '';
  state.umpan = `BENAR! "${kata.toUpperCase()}" +${poin}.${emas}${komboTxt}`;
  state.umpanBaik = true;
  const terpakai = state.input.slice();
  state.input = [];
  state.bag = refillRack(state.tiles, terpakai, state.bag, r);
  return { ok: true, kata, poin, pakaiEmas, kombo: komboBaru };
}

export function tick(state) {
  if (state.layar !== 'main') return false;
  state.sisaDetik -= 1;
  if (state.sisaDetik <= 0) {
    state.sisaDetik = 0;
    finishGame(state);
    return true;
  }
  return false;
}

export function finishGame(state) {
  state.layar = 'selesai';
  state.input = [];
  if (state.skor > state.skorTerbaik) {
    state.skorTerbaik = state.skor;
    state.rekorBaru = true;
  }
}
