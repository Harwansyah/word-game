[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Harwansyah/word-game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Harwansyah/word-game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# KATA KILAT

Game kata Bahasa Indonesia untuk [make.fun — Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Susun kata dari rak 7 huruf dalam 90 detik — kata benar memakai hurufnya, huruf baru langsung jatuh mengisi rak.

## Cara main

Buka `game/index.html` di browser desktop (atau jalankan server statis di folder `game/`, mis. `python3 -m http.server`, lalu buka http://localhost:8000).

- **Klik ubin / ketik huruf** — pilih huruf untuk menyusun kata
- **Enter** — kirim kata · **Backspace** — hapus huruf terakhir · **Esc** — batalkan kata
- **Hapus** — kosongkan kata yang disusun · **Acak Rak** — kocok urutan ubin

## Aturan

- Kata harus ada di kamus (583 kata Bahasa Indonesia) dan minimal 3 huruf.
- Poin kata: panjang × 10. Kata tidak dikenal atau sudah ditemukan = kombo putus.
- Waktu: 90 detik per permainan. Skor terbaik tersimpan di localStorage.

## Twist-nya: Huruf Emas & Kombo

- **Huruf Emas** — satu ubin emas di rak menggandakan poin kata yang memakainya.
- **Kombo** — kata benar beruntun menaikkan pengali sampai x5; satu kata salah memutus kombo.
- **Rak yang selalu bisa dimainkan** — rak dibuat dari huruf-huruf sebuah kata asli, dan setiap isi ulang dijamin menyisakan kata yang bisa dibentuk. Tidak pernah buntu.

## Struktur

- `game/index.html` — layar judul, permainan, dan akhir ronde
- `game/styles.css` — tampilan (ubin besar, kontras tinggi)
- `game/words.js` — kamus 583 kata Bahasa Indonesia (ditulis tangan)
- `game/rack.js` — membangun dan mengisi ulang rak huruf
- `game/game.js` — mesin game: skor, kombo, timer, validasi kata
- `game/sound.js` — bunyi WebAudio (disintesis, tanpa file)
- `game/shots.js` — adegan `?shot=start|play|end` untuk screenshot
- `game/main.js` — penghubung layar, klik, dan keyboard
- `main.ts` — entrypoint: menyalin `game/` + `screenshots/` dan menulis `dossier.json`
- `screenshots/` — 3 screenshot asli dari kode game (judul, ronde berjalan, akhir ronde)
