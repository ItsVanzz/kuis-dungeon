# Kuis Dungeon

## Coba di laptop (CachyOS, fish)

    sudo pacman -S python tesseract tesseract-data-ind tesseract-data-eng
    cd kuis-dungeon
    env ADMIN_PASSWORD='ganti-password-ini' python server.py

- Admin: http://localhost:8000/admin
- Pemain: http://localhost:8000/

Tanpa ADMIN_PASSWORD, server membuat password acak dan menampilkannya di terminal.
Di localhost, QR hanya berlaku di laptop ini. HP baru bisa scan setelah server di-hosting.

## Jalankan dari drive eksternal

Ekstrak folder ini di drive eksternal, lalu:

    fish --private
    bash pasang-ocr.sh   # sekali saja, hanya bila ingin baca foto soal
    bash jalankan.sh

Data, file sementara, dan HOME server ada di folder ini. Python bawaan sistem tetap dipakai (hanya dibaca).
Sistem operasi sendiri masih bisa menulis log di penyimpanan internal.

## Alur

1. Masuk admin, "Buat paket baru".
2. Isi soal manual, "Impor DOCX", atau "Baca foto atau scan".
3. Periksa soal, tandai jawaban benar, "Simpan paket".
4. "Buat room". Tampilkan QR atau kode ke pemain.
5. Pantau nilai. "Unduh nilai (CSV)" bila selesai.

## Cara main

Karakter berjalan di peta (ketuk lantai, tombol panah, atau "Datangi monster"). Satu monster satu soal,
tiga monster per lantai, 3 soal terakhir melawan Naga api (kalah hanya bila ketiganya benar). Level naik tiap 3 jawaban benar (hanya tampilan).

## Mengganti gambar

Semua tokoh ada di folder `asset` (`karakter/` dan `monster/`) sebagai PNG berlatar transparan, misalnya `rambut-0-0.png`, `baju-0-0.png`,
`topi-0.png`, `goblin-0.png`, `naga-tubuh.png`. Timpa file dengan gambar sendiri yang ukuran kanvas dan posisinya sama:
karakter 360x666, goblin 396x420, naga 640x600. Angka di nama mengikuti urutan pilihan di `static/art.js`.
Gambar bawaan dibuat ulang dengan `node alat/buat_aset.js` (ini menimpa gambar buatan sendiri).

## Format DOCX

    1. Pertanyaan
    (gambar, boleh tidak ada)
    A. pilihan
    B. pilihan
    C. pilihan
    D. pilihan
    Jawaban: B

Gambar di bawah pilihan menjadi gambar pilihan itu.

## Hosting online

Pilih layanan yang:
- menjalankan Dockerfile,
- punya penyimpanan permanen yang dipasang di `/data` (tanpa ini soal dan nilai hilang saat server restart),
- memberi HTTPS,
- menjalankan satu instance saja.

Atur variabel ADMIN_PASSWORD (panjang, jangan mudah ditebak) dan PORT bila diminta layanan.

## Batas

- 100 pemain per room.
- Unggahan maksimal sekitar 10 MB. Gambar di DOCX di atas 5 MB atau berformat selain PNG, JPG, GIF, WEBP dilewati.
- PDF, HEIC, dan impor Excel belum ada.
- Rumus (equation) dan tabel di DOCX tidak terbaca dengan benar.
- Cadangkan folder `data` secara berkala.

## Tes

    sudo pacman -S python-pillow python-docx
    python test.py

## Tema
Pilih Terang/Gelap/Senja lewat dropdown "Tema" di pojok atas (pemain dan admin).

