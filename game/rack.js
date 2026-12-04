// Rak huruf KATA KILAT: membangun dan mengisi ulang rak 7 huruf.
// Rak selalu dibuat dari huruf-huruf sebuah kata asli, jadi selalu ada
// minimal satu kata yang bisa dibentuk. Satu ubin acak jadi Huruf Emas.
import { KATA, KATA_RAK, KATA_SET } from './words.js';

export const RACK_SIZE = 7;

// PRNG kecil yang bisa di-seed, supaya adegan screenshot deterministik.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FREKUENSI = 'aaaaaaiiiiieeeeooooouuuunnnrrttssllmmkkddbbggppccjjhhwwyyffzz';
function hurufAcak(rng) {
  return FREKUENSI[Math.floor(rng() * FREKUENSI.length)];
}

function acakUrutan(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Ambil satu kata acak (5-7 huruf) sebagai sumber huruf rak.
function kataSumber(rng) {
  return KATA_RAK[Math.floor(rng() * KATA_RAK.length)];
}

// Bangun rak baru: huruf-huruf satu kata asli + pengisi sampai 7 ubin.
export function buildRack(rng) {
  const sumber = kataSumber(rng);
  const huruf = sumber.split('');
  while (huruf.length < RACK_SIZE) huruf.push(hurufAcak(rng));
  const tiles = acakUrutan(huruf, rng).map((ch) => ({ ch, gold: false }));
  tiles[Math.floor(rng() * tiles.length)].gold = true;
  return { tiles, sumber };
}

// Tas huruf cadangan: huruf-huruf 3 kata acak, dikocok.
export function buildBag(rng) {
  const huruf = [];
  for (let i = 0; i < 3; i++) huruf.push(...kataSumber(rng).split(''));
  return acakUrutan(huruf, rng);
}

// Apakah ada kata di kamus yang bisa dibentuk dari huruf-huruf ini?
export function anyWordFormable(letters) {
  const hitung = {};
  for (const ch of letters) hitung[ch] = (hitung[ch] || 0) + 1;
  outer: for (const w of KATA) {
    if (w.length < 3 || w.length > letters.length) continue;
    const perlu = {};
    for (const ch of w) {
      perlu[ch] = (perlu[ch] || 0) + 1;
      if (perlu[ch] > (hitung[ch] || 0)) continue outer;
    }
    return w;
  }
  return null;
}

// Isi ulang ubin yang terpakai dari tas; kalau tas habis, buat tas baru.
// Dijamin: sesudah isi ulang, selalu ada kata yang bisa dibentuk.
export function refillRack(tiles, usedIdx, bag, rng) {
  let tas = bag.slice();
  for (const i of usedIdx) {
    if (tas.length === 0) tas = buildBag(rng);
    tiles[i] = { ch: tas.pop(), gold: false };
  }
  const huruf = tiles.map((t) => t.ch);
  if (!anyWordFormable(huruf)) {
    // Tidak ada kata yang bisa dibentuk: bangun ulang rak dari sebuah kata
    // asli, supaya permainan tidak pernah buntu.
    const fresh = buildRack(rng);
    for (let i = 0; i < tiles.length; i++) tiles[i] = fresh.tiles[i];
  }
  // Pastikan selalu ada satu Huruf Emas di rak.
  if (!tiles.some((t) => t.gold)) {
    tiles[Math.floor(rng() * tiles.length)].gold = true;
  }
  return tas;
}

export function isKnownWord(word) {
  return KATA_SET.has(word);
}
