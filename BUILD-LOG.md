# BUILD-LOG — NEON VOID: Arcade Space Shooter

Bounty: **Make the best arcade game** — slug `best-arcade-game-20261201-2000`,
hadiah $100, entries close 2026-12-02T20:00:00Z (= 3 Des 2026 03:00 WIB).
Harness: program/v1. Tanpa entry fee.

Dibangun: 2 Des 2026, selesai ~05:45 WIB (sebelum cutoff blind ronde 1,
02:00 UTC = 09:00 WIB).

## Folder

`~/workspace/makefun-arcade-game-20261201/`

```
LICENSE  README.md  SHOTS.md  BUILD-LOG.md
main.ts  serve.ts
.makefun/owner.json        (wallet publik Harun)
vendor/makefun-game.ts     (harness resmi make.fun — lihat catatan di bawah)
game/index.html  game/style.css
game/src/config.js  game/src/rng.js  game/src/game.js
game/src/render.js  game/src/audio.js  game/src/hud.js  game/src/main.js
screenshots/1-menu.jpg  2-action.jpg  3-boss.jpg  4-over.jpg
```

## Game — NEON VOID: Arcade Space Shooter

Neon space shooter 1280×720, keyboard + mouse, offline. WASD/panah
terbang, Spasi tembak (klik-tahan juga bisa), P pause, M suara, R restart.
Drone, weaver, tank — makin banyak tiap wave; boss Void Cruiser tiap
wave kelipatan 5 (kipas peluru 5 arah + HP bar). Combo: kill beruntun
dalam 3 detik menaikkan multiplier sampai x8; kena hit mereset combo
dan senjata ke Lv1. Power-up (drop 22% per kill): SPREAD (sampai 3 arah),
RAPID (10 dtk), SHIELD (8 dtk), 1UP (maks 5 nyawa), ★ +500. Skor =
kill × multiplier + bonus clear wave (250 × wave) + bonus boss
(1000 × wave). Game over + restart (R).

## Cara menjalankan

```sh
cd ~/workspace/makefun-arcade-game-20261201
node serve.ts   # lalu buka http://localhost:8080
```

Mode demo untuk screenshot: `?shot=menu|action|boss|over&seed=7`
(1 frame beku, reproduktif). Bench: `?bench=1`.

## Uji

**Simulasi Node** (`/tmp/test-arcade.mjs`, 44 checks): lolos semua —
determinisme per seed (snapshot identik), start/wave 1, tembak → kill
drone + skor, combo naik ke x2 setelah 4 kill, wave clear → bonus 250
→ wave 2, boss muncul di wave 5 (HP 90), kena hit → nyawa berkurang
→ game over setelah 3 hit, power-up SPREAD/SHIELD/1UP + shield
menahan peluru, keempat mode `?shot=` sesuai config.

**Browser headless** (Chromium Playwright, 1280×720): 4 screenshot
diperiksa visual — menu, aksi wave 3 (skor, COMBO x4, nyawa, musuh,
power-up), boss wave 5 (HP bar + kipas peluru + SHIELD), game over
(skor akhir 031750, 47 kill, 312 tembak). Tidak ada error JS di console
(setelah perbaikan: favicon inline `data:,` menghilangkan 2× 404
favicon; statistik game-over diisi 47 kill / 312 tembak agar konsisten
dengan skor). Live play 3 detik (Enter + tembak + gerak) terverifikasi
render. Bench: 600 langkah sim+render dalam 109 ms = **5514 fps**.

**Determinisme main.ts** — 2 run (`MAKEFUN_OUTPUT_DIR=/tmp/out1|out2`),
`diff -r` IDENTICAL, semua sha256 sama:

| File | sha256 |
| --- | --- |
| dossier.json | d89ebfc87d4826893246774f4b747efc1ff26a5c86268a4d4d04dae9f612ab91 |
| game/index.html | b927a664bad2714ee561d06e80ad76a87f44f29566d42f3bbb210cad59446ec4 |
| game/src/audio.js | 7528e87afe0bacb40dd879124f7016dfc6be704519c2f7f445da31ff58d96695 |
| game/src/config.js | 110bf5bd6b39d2c11a1238d5f45c2af73caa070147c4afa8796f06d652634919 |
| game/src/game.js | 99a9b13d527a6e906e13543f62810346bdcd1e582fdceffff78195efd9b50adf |
| game/src/hud.js | 46bb0211067af1695e5bc51e64e3912aaa5620719aec40689cbe9468ff3ea3cc |
| game/src/main.js | d17975b0d0f32f2d8f40520d37f7c44757497af610adba20bb086d6887b75e73 |
| game/src/render.js | b122494763a55aff208ea846e9367250f1559ee242837c944892a9dcb1ef40f2 |
| game/src/rng.js | 05cc8d07fa13fd3b62b4d3a04f900bf63572660fda7432895da79a9c74fe1d3d |
| game/style.css | c34ba384231d3518eb6de2c926b9394f85c004eaea1f8e51aa8a5fc01d02bf70 |
| screenshots/1-menu.jpg | 68e3f0f82bcb00266f157a8a16480fe693adc6f4d99e3f4bf9fe77c87aa3d75b |
| screenshots/2-action.jpg | 8a950d10d4871d957ee02dc3051a58e7d663097a987229efeb81c496d0f14f32 |
| screenshots/3-boss.jpg | 51e8abc3531922ebeca5ccfdbcf88f3b666b937f7182493bad0e12695e7ae4f4 |
| screenshots/4-over.jpg | e167f43f4bf33e56aef7f3f103da5a6347dcd38e68eb75872fbec1139ff28e41 |

Dossier: schema `makefun/dossier/v1`, 305.716 byte, teks 42.313 byte
(dalam cap 163.840), 4 gambar. Semua screenshot 1280×720, ≤ 256 KiB
(62 / 39 / 45 / 48 KiB).

## Screenshot

| File | URL | Isi |
| --- | --- | --- |
| 1-menu.jpg | `?shot=menu&seed=7` | Menu + cara main |
| 2-action.jpg | `?shot=action&seed=7` | Wave 3, skor 012500, COMBO x4, 6 musuh + 2 power-up |
| 3-boss.jpg | `?shot=boss&seed=7` | Wave 5, boss Void Cruiser HP ~55%, SHIELD aktif |
| 4-over.jpg | `?shot=over&seed=7` | Game over, skor 031750, wave 4, 47 kill, 312 tembak |

## Catatan kepatuhan

- **Semua kode game + main.ts + serve.ts + README ditulis tangan** di sesi
  ini dengan tool write (tidak ada cp/salin dari entri lama).
- `vendor/makefun-game.ts` adalah **kode harness resmi make.fun** (bukan
  kode game): disalin dari starter kit asli (`kit/starter/vendor/` di
  entri flight-game), sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
  — identik dengan entri lama, sesuai instruksi header file itu sendiri
  ("Copy it to vendor/makefun-game.ts"). Scorer menjalankan file ini
  byte-for-byte untuk memverifikasi dossier.json.
- Wallet di `.makefun/owner.json` hanya alamat publik Harun
  (`cFx7emsHcz14j9Rt5STNwCwffgKoCWELJZWziUTpoL6`); tidak ada seed/key.
- Tidak ada repo GitHub dibuat dan tidak ada submit dari sesi ini —
  repo + submit tugas parent. Tidak ada kit baru diunduh.

## Yang belum selesai

- Repo GitHub + submit (tugas parent).
- Belum dimainkan di HP asli (hanya headless Chrome 1280×720).
- Play code bounty belum diverifikasi dari halaman bounty (tugas parent
  sebelum submit — pakai kode dari halaman bounty saat itu, bukan dari
  chat/entri lama).
