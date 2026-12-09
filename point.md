# Catatan Diskusi

## Cara melanjutkan di akun lain
Unggah file ini, lalu tulis: "Lanjutkan diskusi dari point.md".

## Spesifikasi laptop
- Axioo Hype 10, Intel Celeron N4020
- RAM 8 GB DDR4, SSD 256 GB
- CachyOS Hyprland, shell fish

## Preferensi
- Setiap point diskusi dicatat di point.md, terutama sesaat sebelum limit token.
- Mode jawaban: /ultracave (ringkas), berlaku sampai "stop caveman" atau "normal mode".

## Point 1 (5 Desember 2026): ide game kuis
Permintaan: game sambil menjawab soal seperti Kahoot. Jawaban salah mengurangi nyawa. Minta contoh dulu, **jangan dibuat dulu**.

Contoh konsep yang diberikan:
- A. Kuis Dungeon: tiap monster satu soal. Benar, monster kena serang. Salah, nyawa berkurang.
- B. Lari Rintangan: karakter berlari, pilih jawaban sebelum menabrak rintangan.
- C. Tower Panjat: benar naik satu lantai, salah kehilangan nyawa, lava terus naik.

Aturan dasar: 3 nyawa, timer 15 detik (waktu habis dihitung salah), 4 pilihan jawaban, skor bonus untuk jawaban cepat, nyawa 0 berarti game over.

Saran teknis: game web HTML, CSS, JavaScript (ringan untuk Celeron N4020), soal disimpan di file JSON, mulai dari single player.

## Point 2 (5 Desember 2026): konsep dipilih
Pengguna memilih konsep A, Kuis Dungeon. Game belum dibuat.

## Point 3 (5 Desember 2026): mode permainan
- Tiap pemain bermain sendiri-sendiri di perangkatnya.
- Jawaban dan nilai tiap pemain muncul di laptop admin, seperti server Kahoot.

Usulan (belum disetujui): laptop admin menjadi server (Python bawaan), pemain membuka lewat browser di WiFi yang sama, admin punya halaman dashboard berisi nama, jawaban, nyawa, dan nilai.

## Point 4 (5 Desember 2026): cara bergabung
- Pengguna tidak mau bergantung pada WiFi.
- Pemain masuk ke server admin dengan scan QR atau memasukkan kode, seperti Kahoot.
- Tafsiran (perlu konfirmasi): pemain boleh memakai internet masing-masing, misalnya data seluler.

Opsi:
1. Laptop admin sebagai server ditambah tunnel (contoh Cloudflare Tunnel). Alamat sementara berubah tiap dijalankan, cocok dengan QR.
2. Server di hosting online. Alamat tetap, pemain cukup ketik alamat lalu kode. Disarankan jika ingin persis seperti Kahoot.

## Point 5 (5 Desember 2026): hosting dipilih
Pengguna memilih opsi 2, server di hosting online. Layanan hosting belum dipilih. Game belum dibuat.

## Point 6 (5 Desember 2026): soal diisi admin
Admin atau pemilik server bisa memasukkan soal sendiri, jadi tema bebas.

Usulan isian: pertanyaan, 4 pilihan, jawaban benar, waktu (default 15 detik). Bisa tambah, ubah, hapus. Halaman admin dilindungi password.

## Point 7 (5 Desember 2026): soal banyak seperti ulangan
Jumlah soal bisa banyak.

Usulan (belum disetujui):
- Soal dikelompokkan per paket ulangan.
- Impor sekaligus dari Excel/CSV.
- Jumlah nyawa diatur admin, termasuk opsi: nyawa habis tetap boleh lanjut, supaya semua soal terjawab.
- Soal dan pilihan jawaban bisa diacak.
- Rekap nilai (skala 100) bisa diunduh.

## Point 8 (5 Desember 2026): gambar dan DOCX
- Soal bisa memakai gambar (JPG, PNG, dan format lain).
- Soal bisa dimasukkan dari file DOCX.

Usulan: dukung JPG, PNG, WEBP, GIF; gambar besar dikecilkan otomatis; impor DOCX memakai template (nomor soal, pilihan A sampai D, baris "Jawaban: B"), lalu admin memeriksa hasilnya sebelum disimpan.

## Point 9 (5 Desember 2026): foto soal kertas
Admin memfoto soal di kertas, lalu teksnya terbaca otomatis menjadi soal.

Opsi pembaca:
1. OCR gratis (Tesseract, mendukung bahasa Indonesia): cocok untuk cetakan jelas.
2. API AI pembaca gambar: lebih akurat untuk foto miring atau rumit, perlu API key dan bisa berbayar.

Hasil bacaan wajib diperiksa admin. Kunci jawaban diisi admin jika tidak tertulis di kertas.

## Point 10 (5 Desember 2026): hasil scan
Soal hasil scan (JPG, PNG, dan format gambar lain) juga bisa diunggah dan dibaca, sama seperti foto. Usulan tambahan (belum disetujui): dukung PDF.

## Point 11 (5 Desember 2026): nyawa habis
Pemain tidak bisa main lagi dan hanya bisa melihat papan skor.

## Point 12 (5 Desember 2026): gaya anime dan hias karakter
Tampilan bergaya anime dan karakter bisa dihias.

Usulan: karakter chibi 2D orisinal berlapis; pilihan rambut, warna rambut, mata, baju, aksesori, senjata; monster juga orisinal. Tidak memakai karakter anime yang sudah ada.

## Point 13 (5 Desember 2026): game dibuat
Pengguna menulis "buat". Hasil: kuis-dungeon.zip (server Python tanpa pustaka tambahan, halaman pemain dan admin, Dockerfile, README).

Sudah ada: kode room dan QR, 3 nyawa, game over lalu papan skor, karakter chibi bisa dihias (semua terbuka), paket soal, gambar, impor DOCX, OCR foto/scan (Tesseract), acak soal, pantau jawaban, unduh nilai CSV.

Belum ada: PDF, HEIC, impor Excel.

Sudah diuji: test.py lulus, alur admin dan pemain di browser. Belum diuji: Docker, hosting, HP asli, foto soal asli.

## Point 14 (5 Desember 2026): ingin seperti RPG
Pengguna ingin gamenya seperti RPG. Belum dikerjakan.

Usulan:
- A. Peta jelajah: karakter berjalan di dungeon, bertemu monster, soal muncul saat bertarung.
- B. Pertarungan RPG tanpa peta: HP bar, level, EXP, jurus, boss.

Aturan tetap: 3 nyawa, jawaban dan nilai terpantau admin.

## Point 15 (5 Desember 2026): mode RPG dibuat
Pengguna memilih A (peta jelajah). Sudah dibuat: peta 7x7, 3 monster per lantai, Raja dungeon di soal terakhir, level dan EXP (hanya tampilan), HP monster. Server dan halaman admin tidak berubah. Diuji di browser ukuran HP: selesai, game over, muat ulang halaman. Belum diuji di HP asli.

## Point 16 (5 Desember 2026): cara menjalankan tes
Pasang: `sudo pacman -S python-pillow python-docx`. Di folder kuis-dungeon: `python test.py`. Hasil benar: `SEMUA LULUS`.

## Point 17 (5 Desember 2026): jalankan di HDD eksternal
Pengguna ingin semua file dan config di HDD eksternal. Dibuat jalankan.sh (data, tmp, HOME di folder game) dan pasang-ocr.sh (Tesseract dibuka ke folder opt, butuh ext4/btrfs). pasang-ocr.sh belum diuji di Arch.

## Point 18 (5 Desember 2026): penjelasan bahasa dan alur
Bahasa: Python (server, pustaka bawaan), JavaScript, HTML, CSS, SVG (karakter), Bash (skrip peluncur). Data: file JSON. OCR: Tesseract.
Alur: admin isi soal, buat room, pemain scan QR atau isi kode, hias karakter, jalan di peta, jawab soal, nilai dihitung server, admin pantau dan unduh CSV.

## Point 19 (5 Desember 2026): penjelasan versi sederhana
Pengguna minta bahasa dan alur dijelaskan dengan bahasa sehari-hari. Intinya: HTML kerangka, CSS tampilan, JavaScript gerak, Python wasit dan pencatat nilai.

## Point 20 (5 Desember 2026): kenapa tesnya bukan JavaScript
test.py memakai Python karena yang diuji server Python. JavaScript jalan di browser, dicek dengan membuka game.

## Point 21 (5 Desember 2026): dulu pakai npm run
Pengguna dulu menjalankan proyek dengan npm run (Node.js). Opsi: (1) tetap Python, tambah package.json agar npm start dan npm test bisa dipakai; (2) tulis ulang server ke Node.js. Menunggu pilihan.

## Point 22 (5 Desember 2026): tetap Python
Pengguna menjawab "sudah py": diartikan tetap memakai Python, tanpa npm.

## Point 23 (5 Desember 2026): fungsi Python
Python untuk server: menyimpan soal dan nilai, menilai jawaban, mengurus room, password admin, QR, impor DOCX dan foto.

## Point 24 (5 Desember 2026): karakter anime unisex
Dibuat ulang sesuai contoh gaya dari pengguna (desain orisinal, bukan salinan): proporsi anime, unisex, mata cokelat gelap, 13 pilihan (kulit, rambut, mata, baju, celana, warna, alas kaki, topi/helm/tudung, kacamata/topeng/masker, tas, senjata). Gambar vektor, tidak sedetail ilustrasi contoh.

## Point 25 (5 Desember 2026): desain bos
Pengguna meminta bos seperti karakter dari Naruto. Tidak dibuat karena karakter berhak cipta. Ditawarkan bos orisinal: naga kristal es, ksatria raksasa, atau pohon purba. Menunggu pilihan.

## Point 26 (5 Desember 2026): bos Naga api
Pengguna memilih naga api. Dibuat bos orisinal: bersayap, bertanduk, sisik jingga, menyembur api. Menggantikan Raja dungeon di soal terakhir.

## Point 27 (5 Desember 2026): ukuran saat lawan bos
Saat melawan Naga api, karakter pemain dikecilkan dan naga dibesarkan.

## Point 28 (5 Desember 2026): bos butuh 3 jawaban benar
3 soal terakhir paket menjadi pertarungan Naga api (HP 3). Naga kalah hanya bila ketiganya benar. Jika ada yang salah, nyawa berkurang dan di akhir tertulis "Naga api masih berdiri". Tidak ada soal tambahan, nilai tidak berubah. Paket di bawah 3 soal: semua soal melawan bos.

## Point 29 (5 Desember 2026): monster biasa jadi goblin
Pengguna memberi gambar contoh goblin. Dibuat goblin orisinal (tidak menyalin gambar), tiga variasi: pentung, ketapel, tameng. Menggantikan slime, kelelawar, golem.

## Point 30 (6 Desember 2026): gambar PNG, lebih hidup, naga merah
Karakter, goblin, dan naga kini dirakit dari 177 file PNG di static/aset (bisa diganti satu per satu). Gambar lebih berbayang, proporsi lebih tinggi, ada gerak napas, kedip, kepak sayap, sembur api. Naga jadi merah. Level gambar: ilustrasi vektor, belum semi-realistis seperti ilustrator.

## Point 31 (6 Desember 2026): cara hosting
Cukup satu alamat: / untuk pemain, /admin untuk admin. Tidak perlu beli domain. Usulan: Railway (Docker, volume di /data, alamat bawaan). Kode diunggah ke repo GitHub privat; buat .gitignore dulu agar data tidak ikut. Variabel: ADMIN_PASSWORD, PORT=8000. Render gratis tidak cocok (penyimpanan hilang). Belum diuji di hosting.

## Point 32 (6 Desember 2026): folder asset
Pengguna ingin semua karakter ada di folder asset dalam game. 177 PNG dipindah dari static/aset ke asset/karakter/(tubuh, mata, rambut, baju, celana, sepatu, topi, wajah, tas, senjata) dan asset/monster/(goblin, naga).

## Point 33 (6 Desember 2026): ruang kostum terpisah
Alur pemain: masuk room (kode dan nama) dulu, baru masuk ruang kostum, lalu tekan "Mulai main". Penampilan disimpan ke server lewat /api/avatar dan hanya bisa diganti sebelum soal pertama.

## Belum diputuskan
- Layanan hosting

## Point 34 — Tampilan Stitch + ganti tema
- Seluruh UI (pemain + admin) diganti ke gaya sistem desain Stitch: terang, biru tua, tepi lembut, kartu datar, huruf Red Hat Display / Instrument Sans / Source Code Pro (Google Fonts, cadangan system-ui).
- Ganti tema: 3 pilihan (Terang = Stitch, Gelap, Senja) lewat dropdown "Tema" di bilah atas, pemain dan admin. Disimpan di localStorage (try/catch); bawaan mengikuti prefers-color-scheme.
- File: static/theme.js (baru), static/style.css (token per [data-theme]), index.html & admin.html (bilah atas + font).
- Ruang kostum layar lebar: pratinjau kiri, pilihan kanan (2 kolom).
- Belum: ikon Material Symbols (tidak dipakai), uji di HP asli.

## Point 35 — Akun dan login Google (dikembalikan ke versi sebelumnya)
- Versi dengan akun (email, Google, lupa password) disimpan di kuis-dungeon-akun-google.zip. Folder game dikembalikan: masuk pakai nama + kode room, admin pakai ADMIN_PASSWORD.
- Mau pakai lagi: ekstrak zip itu.

## Point 36 — Dashboard peringkat terpisah + alur masuk dua langkah
- Halaman baru /dashboard?k=KODE (static/dashboard.html, dashboard.js): kartu peringkat tiap pemain dengan karakter yang dipakai, nyawa, skor, nilai, progres soal, status (Bermain/Gugur/Selesai). Diperbarui tiap 3 detik, ikut tema. Data dari /api/dashboard (tanpa kunci jawaban dan tanpa token).
- Admin: tombol "Lihat dashboard" di bawah QR dan kode room, membuka dashboard di tab baru (cocok untuk proyektor).
- Masuk pemain: langkah 1 kode room (dicek ke /api/cek), langkah 2 nama. Dari scan QR (?k=) kode dilewati, langsung minta nama. Tombol "Ganti kode room" tersedia.
- Catatan: karakter baru tampil sesuai pilihan setelah pemain menekan "Mulai main" di ruang kostum. Sebelumnya tampil karakter bawaan.
- Siapa pun yang tahu kode room bisa membuka dashboard-nya (hanya nama, karakter, skor).

- Revisi dashboard: tampilan daftar memanjang (satu baris per pemain): peringkat, karakter di samping kiri, nama+status, nyawa, bilah progres, skor, nilai. Di HP baris dipadatkan.

## Point 37 — Detail jawaban dipindah ke dashboard
- Halaman admin: tabel "Pemain" dan "Semua jawaban" dihapus. Sisa: QR, kode, tombol Lihat dashboard, CSV, Tutup room.
- Dashboard: klik baris pemain (karakter/nama/peringkat) membuka rincian: "Benar X, salah Y, belum dijawab Z" dan kotak per nomor soal 1..N (Benar/Salah + huruf pilihan, hijau/merah dengan teks). Tetap terbuka saat data diperbarui.
- Rincian hanya untuk admin: tombol "Lihat dashboard" menitipkan password lewat sessionStorage ke tab baru; kalau dashboard dibuka langsung, ada tombol "Masuk admin untuk melihat detail jawaban". Tanpa itu dashboard hanya menampilkan peringkat.
- Nomor soal = nomor di paket soal (bukan urutan acak yang dilihat siswa).

## Point 38 — Dashboard di tab yang sama + tombol Kembali
- "Lihat dashboard" tidak lagi membuka tab baru: pindah ke /dashboard di tab yang sama. Tombol "Kembali" (hanya tampil untuk admin) kembali ke /admin#room=KODE, yang otomatis masuk lagi (password dari sessionStorage tab) dan membuka tampilan QR room itu.
- Dashboard yang dibuka tanpa lewat admin tidak punya tombol Kembali.

- Revisi tampilan room admin: kartu lega dua kolom (QR kiri 240px; kanan kode, alamat, dan tombol Lihat dashboard / Unduh CSV / Tutup room dengan jarak). Di HP bertumpuk satu kolom.

- Revisi tombol room: "Lihat dashboard" di dalam kotak di bawah kode; "Unduh nilai (CSV)" dan "Tutup room" di bawah kotak (di luar).

- Revisi tombol room: "Lihat dashboard" memanjang penuh di luar kotak, di atas dua tombol "Unduh nilai (CSV)" dan "Tutup room" (sejajar dua kolom).

- Jarak tombol room dilonggarkan (kotak, Lihat dashboard, dua tombol bawah).

## Point 39 — Uji 200 pemain, dua perbaikan
- Uji beban lokal: 200 pemain masuk bersamaan, tiap pemain jawab 10 soal, 3 dashboard memantau. Hasil awal: ~100 gagal.
- Perbaikan 1: antrean koneksi server bawaan Python hanya 5, jadi saat 200 siswa scan QR bersamaan banyak yang "Connection reset". Sekarang `request_queue_size = 512` (class Server di server.py).
- Perbaikan 2: batas room 100 pemain (tertulis di kode). Sekarang `MAX_PLAYERS` (bawaan 300, bisa diubah lewat variabel env).
- Hasil sesudah: 200 pemain, 2778 request, 0 gagal, median 125 ms, p95 258 ms, max 506 ms. db.json ~62 KB.
- Catatan: uji di 2 core bersama program penguji, bukan di Railway. Railway Free: 1 vCPU, 0,5 GB RAM, service bisa tidur. Bangunkan server sebelum kuis. Lonjakan pertama (join serentak) paling berat; sarankan siswa masuk bertahap atau tahan sampai kode dibagikan.
- Perlu push ulang ke GitHub supaya Railway memakai perbaikan ini.

## Point 40 — Halaman hasil (podium juara 1-2-3)
- Tombol di room admin diganti jadi "Lihat hasil". Alur: QR/kode > Hasil > Dashboard. Tombol Kembali naik satu tingkat (dashboard > hasil > QR).
- /hasil?k=KODE (static/hasil.html, hasil.js): podium 3 juara dengan karakter. Urutan layar (setelah ditukar): juara 2 kiri, juara 1 tengah (paling tinggi), juara 3 kanan. Tiap anak tangga memuat lencana karangan daun + mahkota + angka (emas/perak/perunggu), digambar sendiri sebagai SVG (bukan gambar jadi). Di bawah podium ada tombol "Lihat dashboard" ke daftar lengkap.
- Peringkat diurutkan skor (sama dengan dashboard). Bila pemain kurang dari 3, hanya anak tangga yang terisi yang tampil.
- Tombol Kembali di halaman hasil hanya untuk admin (password disimpan di sessionStorage tab). Dashboard sekarang selalu punya Kembali ke hasil.
- test.py kini juga memeriksa /hasil, /dashboard, /admin, / mengembalikan halaman.
- Belum ditandai v1.0.0 (menunggu persetujuan hasilnya).

## Point 41 — Impor PDF dan batas file 20 MB
- Admin > editor soal: tombol baru "Impor PDF". PDF berteks dibaca dengan pdftotext (poppler). PDF scan/foto (tanpa teks) otomatis dibaca per halaman: pdftoppm 150 dpi + Tesseract OCR, maksimal 25 halaman (impor.PDF_OCR_HALAMAN). Teks hasil baca muncul di kotak untuk diperbaiki lalu diproses ulang, sama seperti baca foto.
- Format soal sama: "1. Pertanyaan", "A." sampai "D.", "Jawaban: B".
- Batas unggah file impor naik ke 20 MB (MAX_BODY server 30 MB karena base64 menambah sepertiga). Pemeriksaan juga di browser. Gambar di dalam soal tetap maksimal 5 MB per gambar.
- Gambar/diagram di dalam PDF tidak ikut terambil (hanya teks). DOCX masih bisa membawa gambar.
- Dependensi: Dockerfile ditambah poppler-utils; pasang-ocr.sh ikut mengunduh paket poppler ke folder opt (lokal). Bila poppler sudah terpasang di sistem, tidak perlu apa-apa.
- Uji: PDF berteks 3 soal terbaca 3/3 soal, PDF scan 3/3 lewat OCR, 19 MB dan 21 MB diterima server (ditolak isi bukan PDF, bukan karena ukuran). Belum diuji: PDF dua kolom, PDF 20 MB asli, kecepatan OCR di Celeron N4020.


## Point 42 — Pilih hukuman saat salah: nyawa atau skor
- Dasar: zip 1c41a363 (berakhir di Point 41, tanpa bos kecil). Jawaban salah atau waktu habis = monster menyerang; pemain memilih "Kurangi nyawa" (-1 nyawa) atau "Kurangi skor" (-100, minimal 0, nyawa tetap).
- Nilai (persen benar) tidak berubah, hanya skor yang bergeser. CSV dan peringkat memakai skor setelah hukuman.
- Server: `grade()` menandai `pending`, endpoint baru `/api/penalty {token, mode: nyawa|skor}`, `settle()` menerapkan. Lanjut tanpa memilih (reload, /api/next) = nyawa berkurang.
- Pengurang skor: `PENALTY_SCORE = 100` di server.py; belum ada pengaturan admin. UI: play.js `choosePenalty()`, gaya `.penalty` di style.css.
- Tidak disentuh: tembok (`#var(--shade)` masih salah ketik di tree ini), bos kecil (tidak ada di zip ini).

## Point 43 — Nama monster bahasa Inggris, nuansa seram
- Nama tampil di pertarungan (play.js) diganti: Goblin pentung → Goblin Skullcrusher, Goblin ketapel → Goblin Sharpshooter, Goblin tameng → Goblin Ironwall, Naga api → Inferno Dragon (mengikuti gaya penamaan di screenshot user). Teks peta, hasil bos, aria-label (art.js), dan README ikut diganti.
- Bos kecil (Crimson Blademaster, Doomhorn Knight, Hexsmoke Witch, Skullcaller Shaman) tidak ada di zip dasar 1c41a363, jadi belum ada.
- Hanya teks; gambar monster tidak diubah.

## Catatan gabungan (Point 44-47)
- Dasar: kuis-dungeon_1.zip (sudah ada Point 42 hukuman nyawa/skor dan Point 43 nama Inggris). Bagian bos kecil dari sesi lain ditambahkan ke sini tanpa mengubah fitur hukuman, nama, server.py, atau test.py. Penomoran point bos kecil digeser jadi 44-47. Di duel bos kecil, jawaban salah tetap memunculkan pilihan hukuman lalu duel lanjut ke soal berikutnya.

## Point 44 — Empat bos kecil per lantai
- Permintaan: empat tokoh dari gambar referensi (petarung, ksatria bertanduk, penyihir, dukun tengkorak) jadi musuh. Pilihan user: opsi 1 = tiap lantai punya satu bos kecil, dua monster lain tetap goblin, Naga api tetap bos terakhir. Ikat mata diganti ikat kepala (petarung dan penyihir).
- Gambar dibuat orisinal (bukan salinan referensi), vektor lalu PNG 360x510 (kanvas 120x170): asset/monster/bos-kecil/{petarung,ksatria,penyihir,dukun}.png. Kode gambar ada di alat/buat_aset.js (objek `mini`). Bisa render sebagian saja: `node alat/buat_aset.js petarung,ksatria`.
- Urutan tetap, bergilir menurut nomor lantai: lantai 1 Pendekar ikat kepala, 2 Ksatria bertanduk, 3 Penyihir dupa, 4 Dukun tengkorak, lalu ulang. User belum menjawab soal urutan acak, jadi dipakai tetap.
- Bos kecil = monster nomor terakhir tiap lantai (lantai terakhir yang kurang dari 3 soal tetap punya satu). HP 1 soal, sama seperti goblin. Di peta ia dikunci: baru bisa dilawan setelah monster lain di lantai itu kalah ("Kalahkan monster lain dulu"); tombol Datangi monster melewatinya sampai terakhir.
- Berkas berubah: static/art.js (MINI, foeName, monster), static/play.js (lastSpot, sprite, kunci bos kecil), static/style.css (.rig.mini), alat/buat_aset.js.
- Uji: test.py lulus; uji browser 8 soal berurutan: Goblin, Goblin, Pendekar, Goblin, Ksatria, Naga api. Belum dicoba lantai ke-3 dan ke-4 (Penyihir, Dukun) di game, hanya gambarnya yang dicek. Belum dicoba di HP asli.
- Dilewati: tidak ada animasi khusus (api penyihir, asap dupa) dan tidak ada suara. README bagian "Mengganti gambar" belum disebut ukuran bos kecil, ditambahkan di point ini: bos kecil 360x510.
- Masih tertunda dari sebelumnya: push GitHub, tag v1.0.0, hosting Railway, tes OCR di Celeron.


## Point 45 — Aturan kerja: tangkapan layar tiap perubahan
- Permintaan user: setiap ada perubahan tampilan/game, sertakan screenshot hasilnya (ss) di balasan.
- Cara: jalankan server + Playwright dalam satu perintah (server mati setelah panggilan selesai), tangkap layar, gabung dengan PIL, lalu tampilkan lewat present_files.
- ss pertama: ss-duel-bos-kecil.png dan ss-peta-bos-kecil.png. Uji 15 soal lancar: Goblin, Goblin, Pendekar | Goblin, Goblin, Ksatria | Goblin, Goblin, Penyihir | Goblin, Goblin, Dukun | Naga api. Keempat bos kecil sudah terbukti muncul di game.

## Point 46 — Goblin per lantai mengikuti jumlah soal, bos kecil 2 soal
- Aturan user: 20-25 soal maksimal 4 goblin per lantai, 30 ke atas maksimal 5. Angka yang tidak disebut user, diasumsikan: di bawah 20 soal = 2 goblin, 26-29 soal = 4 goblin (aturan 20-25 diteruskan sampai 29). Bos kecil sekarang 2 soal dan baru bisa dilawan setelah semua goblin di lantai itu kalah (kunci dari Point 42 tetap).
- Rencana lantai: fungsi plan(total, boss) di static/play.js. Satu lantai = G goblin + bos kecil, jadi soal per lantai = G + 2 (4 / 6 / 7). Lantai sisa: n soal = (n-2) goblin + bos kecil; bila sisa tepat 1 soal, lantai itu hanya 1 goblin. Naga api tetap 3 soal di lantai terakhir.
- Bos kecil 2 soal: duel berlanjut tanpa kembali ke peta, bar HP 2 bagian, turun 1 tiap jawaban benar. Setelah 2 soal bos kecil selesai (hilang dari peta) walau ada jawaban salah, sama seperti Naga api. Muat ulang di tengah duel bos kecil: bar HP mulai lagi dari 2/2 tapi soal tetap lanjut yang tersisa.
- Peta: sekarang 6 tempat monster (angka 1-6, angka terakhir = bos kecil). Tiga peta diubah dan dicek otomatis: tiap monster terjangkau walau monster lain masih hidup (tiga dinding dibuka karena ada yang terkurung).
- Contoh hasil: 8 soal = 3 lantai (GG+bos | G | naga). 24 soal = 5 lantai. 35 soal = 6 lantai (lantai ke-5 hanya GG+Pendekar). 40 soal = 7 lantai (5 lantai penuh 5 goblin + bos kecil, lantai ke-6 hanya bos kecil karena sisa 2 soal, lantai ke-7 Naga api; dihitung, belum diuji langsung).
- Uji browser: 8 soal GGPPGNNN; 24 soal GGGGPP GGGGKK GGGGYY GDD NNN; 35 soal GGGGGPP GGGGGKK GGGGGYY GGGGGDD GGPP NNN. test.py lulus. Screenshot: ss-lantai-goblin-bos2soal.png.
- Belum: uji di HP asli; kunci bos kecil belum ada tanda gembok di peta (ditawarkan, belum disetujui).

## Point 47 — Aturan di bawah 20 soal (nama Inggris sudah ada di Point 43)
- Di bawah 20 soal: 3 goblin per lantai dan bos kecil HP 1 (1 soal), bukan lagi 2 goblin. Mulai 20 soal: 4 goblin (20-29) atau 5 goblin (30+), bos kecil 2 soal. Fungsi: miniSoal() dan plan() di static/play.js; plan sekarang mengembalikan {e, mini} per lantai.
- Lantai sisa di bawah 20 soal: (n-1) goblin + bos kecil; sisa 1 soal = bos kecil saja. Contoh: 8 soal = GGGP | K | naga (3 lantai); 19 soal = GGGP GGGK GGGY GGGD | naga (5 lantai).
- Nama monster (semua) kini Inggris, di static/art.js (GOBLIN, MINI, NAGA): Goblin Skullcrusher / Goblin Sharpshooter / Goblin Ironwall; bos kecil Crimson Blademaster (petarung), Doomhorn Knight (ksatria), Hexsmoke Witch (penyihir), Skullcaller Shaman (dukun); bos akhir Inferno Dragon. Teks "menunggu / dikalahkan" memakai nama Inggris itu.
- Uji: 8 soal GGGPKNNN, 19 soal GGGPGGGKGGGYGGGDNNN, test.py lulus. Screenshot: ss-nama-monster-inggris.png.
- Catatan: nama monster belum di tempat lain selain game (admin/dashboard tidak memakainya).

## Point 48 — HP bos kecil selalu 1
- Permintaan user: HP bos kecil hanya satu, berlaku untuk semua jumlah soal. miniSoal() di static/play.js sekarang selalu 1 (menggantikan aturan 2 soal untuk 20 soal ke atas di Point 46-47). Jumlah goblin per lantai tidak berubah: <20 soal 3, 20-29 soal 4, 30+ soal 5. Satu lantai = goblin + 1 bos kecil.
- Duel bos kecil sekarang 1 soal, selesai lalu kembali ke peta (logika lanjut-2-soal tetap ada di kode tapi tidak terpakai).
- Uji: 8 soal GGGPKNNN (3 lantai); 24 soal GGGGP GGGGK GGGGY GGGGD P NNN (6 lantai, lantai ke-5 hanya bos kecil karena sisa 1 soal). test.py lulus.


## Point 49 — Perbaikan ketikan CSS tembok
- static/style.css baris 107: `inset 0 -6px #var(--shade)` (salah ketik, bayangan tembok tidak pernah tampil) diperbaiki jadi `var(--shade)`. Hanya tembok peta yang berubah tampilannya (ada garis bayangan di bawah). Bug ini tercatat sejak Point 42.
- Zip 7b230c diperiksa: isi kode sama dengan hasil gabungan bos kecil; test.py lulus; game 8 dan 24 soal jalan di layar 390 dan 1280 piksel tanpa error. git fsck bersih. Tidak ditemukan kerusakan lain; user belum menyebut bagian mana yang rusak.

## Point 50 — Peta dan monster diacak per lantai
- Permintaan user: tiap stage (lantai) monster dan petanya diacak, beda-beda.
- static/play.js: 6 peta dasar (3 lama + 3 baru: D, E, F), tiap lantai juga dicerminkan acak (kiri-kanan / atas-bawah). Peta dua lantai berurutan tidak pernah sama. Bos kecil diacak per "kantong" 4 tokoh (tidak ada yang kembali sebelum keempatnya keluar, dan tidak sama dua lantai berurutan). Jenis goblin (Skullcrusher / Sharpshooter / Ironwall) diacak per tempat monster.
- Benih acak = token pemain (rngFor, urutan, layout di play.js). Jadi tetap sama untuk satu pemain walau halaman dimuat ulang atau ganti perangkat dengan token sama; tiap pemain beda satu sama lain. Belum ada benih per room (semua pemain satu room mendapat susunan sama) — bisa ditambah bila perlu adil.
- Peta baru dicek otomatis: semua monster terjangkau walau monster lain masih hidup (tiga peta baru dan satu dinding peta D/E dibuka karena ada monster terkurung).
- test.py disesuaikan: jumlah peta 6 (sebelumnya 3) dan keterjangkauan dicek untuk monster 1-6 (sebelumnya 1-3). Hanya dua baris yang berubah. Lulus.
- Uji browser 24 soal: bos kecil Crimson > Skullcaller > Hexsmoke > Doomhorn > Crimson, peta 6 lantai semuanya berbeda dan tidak ada dua lantai berurutan sama, muat ulang di lantai 3 menghasilkan peta yang sama. Screenshot: ss-acak-peta-monster.png.
- Belum diuji: HP asli.


## Point 51 — Soal dan peta acak per murid (sudah ada, dibuktikan)
- Permintaan user: peta dan soal tiap murid acak. Tidak ada kode baru: urutan soal dan urutan pilihan jawaban sudah diacak per murid oleh server (join() mengacak `order`, next_question() mengacak pilihan) selama kotak "Acak urutan soal dan jawaban saat room dibuat" di admin dicentang (bawaan: dicentang). Peta, bos kecil, dan jenis goblin diacak per murid lewat token (Point 50).
- Uji 3 murid satu room, 10 soal: urutan soal Budi 6,1,5,9 | Sari 4,5,9,3 | Andi 4,6,7,3; urutan pilihan soal pertama juga beda; ketiga susunan peta lantai 1 berbeda. Screenshot: ss-acak-per-murid.png.
- Catatan: bila admin mematikan kotak acak, soal dan pilihan berurutan sama untuk semua murid (peta tetap diacak). Nilai tidak terpengaruh (jawaban benar diperiksa di server memakai urutan asli).

## Point 52 — Tombol hukuman terbaca di tema gelap/senja
- Bug: `.verdict .penalty` di static/style.css (baris 213) memakai `background:var(--card, #fff)` dan `color:inherit`. Variabel `--card` tidak ada di tema mana pun (tema memakai `--panel`), jadi latar tombol selalu putih; di tema gelap dan senja teks mengikuti warna terang, hasilnya putih di atas putih sehingga "Kurangi nyawa / Kurangi skor" nyaris tak terbaca.
- Perbaikan: `background:var(--panel); color:var(--ink);`. Hanya dua nilai di satu baris; tema terang tampil sama seperti sebelumnya.
- Uji: tiga tema (terang, gelap, senja) sebelum dan sesudah; test.py lulus. Screenshot: ss-tombol-hukuman-diperbaiki.png.
- Catatan: tombol "Kurangi skor" memakai kelas yang sama, ikut terperbaiki.

## Point 53 — Skor boleh minus
- Permintaan user: kalau skor 0 lalu salah dan memilih "Kurangi skor", skor jadi minus (sebelumnya berhenti di 0). `settle()` di server.py: `max(0, ...)` dihapus, skor = skor - `PENALTY_SCORE`. Nilai (persen benar) tidak berubah.
- Tampilan: "Skor -100" di HUD pemain; peringkat, dashboard, hasil, dan CSV ikut menampilkan angka minus apa adanya (diurutkan menurun, minus di bawah).
- Uji: test.py ditambah satu pemain baru (skor 0, salah, hukuman skor, skor -100, nyawa 3); lulus. Screenshot: ss-skor-minus-*.png (HP dan desktop).

## Point 54 — Skor minus merah di semua tema
- Permintaan user: terapkan skor minus dan sesuaikan di semua tema. Skor di bawah 0 sekarang berwarna merah tebal memakai token `--bad` (terang `#b3261e`, gelap/senja `#ff8a80`), jadi kontras terjaga di ketiga tema. Kelas `.neg` di static/style.css (juga untuk `.podium .sc` dan `.pcard .sc` yang punya warna sendiri).
- Dipasang di tiga tempat: HUD pemain (play.js), dashboard (dashboard.js), podium/hasil (hasil.js).
- Uji: tiga tema x HP/desktop (pilih hukuman, skor -100) dan dashboard di tiga tema; tanpa error JS; test.py lulus. Screenshot: ss-tema-*.png. Podium/hasil dengan skor minus belum difoto.
