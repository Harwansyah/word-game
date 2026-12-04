// KATA KILAT — penghubung layar dan mesin game.
// Menangani klik, keyboard, timer, dan adegan ?shot= untuk screenshot.
import { newGameState, startGame, toggleTile, hapusInput, submitWord, tick, finishGame, DURASI_DETIK } from './game.js';
import { stageShot } from './shots.js';
import { bunyi } from './sound.js';

const state = newGameState();
let timerId = null;
let shotMode = null;

const $ = (id) => document.getElementById(id);

function fmtDetik(d) {
  const m = Math.floor(d / 60);
  const s = d % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function tampilkanLayar(nama) {
  for (const l of ['mulai', 'main', 'selesai']) {
    $(`layar-${l}`).classList.toggle('aktif', l === nama);
  }
}

function renderRak() {
  const rak = $('rak');
  rak.innerHTML = '';
  state.tiles.forEach((tile, i) => {
    const b = document.createElement('button');
    b.className = 'ubin' + (tile.gold ? ' emas' : '') + (state.input.includes(i) ? ' terpilih' : '');
    b.textContent = tile.ch.toUpperCase();
    b.setAttribute('aria-label', `Huruf ${tile.ch.toUpperCase()}${tile.gold ? ', huruf emas' : ''}`);
    b.addEventListener('click', () => {
      if (toggleTile(state, i)) { bunyi.klik(); render(); }
    });
    rak.appendChild(b);
  });
}

function render() {
  tampilkanLayar(state.layar);
  // HUD
  $('skor').textContent = state.skor.toLocaleString('id-ID');
  $('waktu').textContent = fmtDetik(state.sisaDetik);
  $('bar-waktu').style.width = `${(state.sisaDetik / DURASI_DETIK) * 100}%`;
  $('bar-waktu').classList.toggle('bahaya', state.sisaDetik <= 10);
  const komboEl = $('kombo');
  komboEl.textContent = state.kombo > 1 ? `Kombo x${Math.min(state.kombo, 5)}` : '';
  komboEl.classList.toggle('tampil', state.kombo > 1);
  $('jumlah-kata').textContent = state.kataDitemukan.length;
  // Kata yang sedang disusun
  const kata = state.input.map((i) => state.tiles[i].ch.toUpperCase()).join('');
  $('kata-susun').textContent = kata || '—';
  $('kata-susun').classList.toggle('kosong', !kata);
  // Umpan balik
  const umpan = $('umpan');
  umpan.textContent = state.umpan;
  umpan.classList.toggle('baik', state.umpanBaik);
  umpan.classList.toggle('buruk', !state.umpanBaik);
  // Daftar kata ditemukan
  const daftar = $('daftar-kata');
  daftar.innerHTML = '';
  state.kataDitemukan.slice().reverse().forEach((w) => {
    const li = document.createElement('li');
    li.textContent = w.toUpperCase();
    daftar.appendChild(li);
  });
  if (state.kataDitemukan.length === 0) {
    const li = document.createElement('li');
    li.className = 'kosong';
    li.textContent = 'Belum ada kata — susun kata pertamamu!';
    daftar.appendChild(li);
  }
  renderRak();
  // Layar selesai
  if (state.layar === 'selesai') {
    $('skor-akhir').textContent = state.skor.toLocaleString('id-ID');
    $('kata-akhir').textContent = state.kataDitemukan.length;
    $('panjang-akhir').textContent = (state.kataTerpanjang || '—').toUpperCase();
    $('terbaik-akhir').textContent = state.skorTerbaik.toLocaleString('id-ID');
    $('rekor-baru').classList.toggle('tampil', state.rekorBaru);
    const akhir = $('daftar-akhir');
    akhir.innerHTML = '';
    state.kataDitemukan.slice().sort((a, b) => b.length - a.length).forEach((w) => {
      const li = document.createElement('li');
      li.textContent = w.toUpperCase();
      akhir.appendChild(li);
    });
  }
}

function mulaiTimer() {
  hentikanTimer();
  timerId = setInterval(() => {
    const selesai = tick(state);
    if (state.sisaDetik <= 10 && state.sisaDetik > 0) bunyi.detik();
    if (selesai) {
      hentikanTimer();
      bunyi.selesai();
      simpanTerbaik();
    }
    render();
  }, 1000);
}

function hentikanTimer() {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
}

function simpanTerbaik() {
  try {
    const lama = Number(localStorage.getItem('katakilat-terbaik') || 0);
    if (state.skor > lama) localStorage.setItem('katakilat-terbaik', String(state.skor));
  } catch { /* penyimpanan tidak tersedia: abaikan */ }
}

function muatTerbaik() {
  try {
    state.skorTerbaik = Number(localStorage.getItem('katakilat-terbaik') || 0);
  } catch { state.skorTerbaik = 0; }
}

function mulaiMain() {
  muatTerbaik();
  startGame(state);
  mulaiTimer();
  render();
}

function kirimKata() {
  if (state.layar !== 'main' || state.input.length === 0) return;
  const hasil = submitWord(state);
  if (hasil.ok) {
    if (hasil.pakaiEmas) bunyi.emas(); else bunyi.benar();
  } else {
    bunyi.salah();
  }
  render();
}

function pilihHurufKeyboard(huruf) {
  if (state.layar !== 'main') return;
  const idx = state.tiles.findIndex((t, i) => t.ch === huruf && !state.input.includes(i));
  if (idx >= 0) { toggleTile(state, idx); bunyi.klik(); render(); }
}

function acakRak() {
  if (state.layar !== 'main') return;
  const rak = state.tiles.slice();
  for (let i = rak.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rak[i], rak[j]] = [rak[j], rak[i]];
  }
  state.tiles = rak;
  state.input = [];
  bunyi.klik();
  render();
}

document.addEventListener('DOMContentLoaded', () => {
  muatTerbaik();
  $('terbaik-mulai').textContent = state.skorTerbaik.toLocaleString('id-ID');

  $('btn-mulai').addEventListener('click', () => { bunyi.klik(); mulaiMain(); });
  $('btn-kirim').addEventListener('click', kirimKata);
  $('btn-hapus').addEventListener('click', () => { hapusInput(state); bunyi.klik(); render(); });
  $('btn-acak').addEventListener('click', acakRak);
  $('btn-ulang').addEventListener('click', () => { bunyi.klik(); mulaiMain(); });
  $('btn-judul').addEventListener('click', () => { hentikanTimer(); state.layar = 'mulai'; bunyi.klik(); render(); });
  $('btn-suara').addEventListener('click', () => {
    bunyi.setBisu(!bunyi.isBisu());
    $('btn-suara').textContent = bunyi.isBisu() ? 'Suara: Mati' : 'Suara: Hidup';
  });

  document.addEventListener('keydown', (e) => {
    if (state.layar === 'mulai' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mulaiMain(); return; }
    if (state.layar === 'selesai' && e.key === 'Enter') { mulaiMain(); return; }
    if (state.layar !== 'main') return;
    if (/^[a-zA-Z]$/.test(e.key)) { pilihHurufKeyboard(e.key.toLowerCase()); }
    else if (e.key === 'Enter') { kirimKata(); }
    else if (e.key === 'Backspace') { e.preventDefault(); state.input.pop(); render(); }
    else if (e.key === 'Escape') { hapusInput(state); render(); }
  });

  // Adegan screenshot: ?shot=start|play|end — tampilkan state tetap, tanpa timer.
  const params = new URLSearchParams(window.location.search);
  shotMode = params.get('shot');
  if (shotMode) {
    muatTerbaik();
    stageShot(shotMode, state);
  }
  render();
});
