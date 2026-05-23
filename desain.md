# Dokumen Desain UI/UX - PackageCounter

## Gambaran Umum

PackageCounter adalah aplikasi web mobile-first untuk scan barcode resi, menghitung paket, dan mengelola hasil scan per sesi. Desain saat ini menekankan:

- kecepatan scan di smartphone
- tampilan ringkas dan minim distraksi
- alur kerja satu tangan
- status penting tampil di dekat area kamera

Target pengguna utama:

- staf packing
- staf fulfillment
- operator gudang yang bekerja cepat dengan volume scan tinggi

## Prinsip Desain

1. Mobile first: seluruh layout diprioritaskan untuk layar sempit.
2. Minimalis fungsional: elemen yang tidak menambah nilai operasional dihapus.
3. Fokus pada scanner: area kamera menjadi pusat perhatian.
4. Feedback cepat: hasil scan, duplikat, bentrok sesi, dan error kamera harus langsung terlihat.
5. Aman untuk penggunaan lama: warna, kontras, dan ukuran touch target tetap nyaman dioperasikan terus-menerus.

## Struktur Halaman Saat Ini

### 1. Header

Header sticky berisi:

- ikon aplikasi
- label `Fulfillment Mobile`
- judul `PackageCounter`
- tombol toggle tema berbasis ikon

Catatan:

- indikator status kamera tidak lagi ada di header
- header dipertahankan ringan agar area atas tidak terasa penuh

### 2. Kartu Scanner

Bagian ini adalah fokus utama aplikasi dan berisi:

- frame kamera dengan tinggi lebih pendek agar area atas lebih ringkas
- garis scan animatif yang bergerak vertikal kontinu di dalam frame
- overlay instruksi singkat
- badge status kecil di dalam frame
- tombol `Debug` dan `Pause`
- banner status kamera untuk kasus error/recovery

Badge status di dalam frame:

- tampil minimalis
- tidak lagi menampilkan label `Live`
- hanya menunjukkan status ringkas seperti `Ready` atau kondisi kamera lain

Teks panduan diperkecil agar tidak bersaing dengan gambar kamera.

### 3. Kartu Ringkasan Statistik

Kartu statistik saat ini menggunakan gaya minimalis:

- panel kaca terang
- angka `Total Paket` besar
- label kecil `Sesi aktif`
- grid 4 statistik: Shopee, JNE, J&T, Lainnya

Elemen yang dihapus dari iterasi sebelumnya:

- judul dekoratif `Fulfillment`
- slogan `Scan cepat tanpa resi ganda`
- gaya visual yang terlalu ramai

### 4. Kartu Manajemen Sesi

Bagian sesi memfasilitasi pengelolaan hasil scan:

- label sesi aktif
- dropdown pemilih sesi
- tombol `Semua Sesi` atau `Lihat Sesi Aktif`
- tombol `Sesi Baru`
- tombol `Rename Sesi`
- tombol `Hapus Sesi`
- modal rename sesi untuk mengganti nama tanpa popup browser bawaan

Desain ini penting karena sesi sekarang adalah bagian inti dari alur kerja.

### 5. Riwayat Scan

Bagian riwayat berisi:

- total item terlihat
- input pencarian resi/ekspedisi
- tombol export dan copy
- toast aksi lokal untuk feedback copy
- daftar resi dengan empty state
- tombol `Tampilkan lagi` untuk list panjang

Setiap item list menampilkan:

- nomor resi
- badge ekspedisi
- waktu scan
- informasi sesi saat berada di mode semua sesi
- tanda bentrok sesi bila resi yang sama ada di sesi lain

### 6. Footer

Footer sticky kini hanya memiliki satu aksi utama:

- `Kirim WA`

Tombol `Bersihkan Data` dihapus karena fungsinya tumpang tindih dengan `Hapus Sesi`.

## Komponen UI Penting

### Scanner Frame

- background gelap
- overlay gradient lembut
- dashed guide area
- scan line animatif dengan beam bergerak vertikal
- status badge kecil di kanan bawah overlay

Tujuan:

- pengguna cepat paham area yang aktif untuk scan
- status kamera tetap dekat dengan konteks visual scanner

### Toast Notification

Toast dipakai untuk:

- scan berhasil
- scan duplikat
- bentrok sesi
- error kamera
- keberhasilan aksi seperti rename, reset sesi, export, copy

Catatan:

- toast scanner tetap berada di area scanner
- aksi copy di bagian riwayat memakai toast terpisah agar tidak bercampur dengan feedback scan

Lokasi toast:

- di bawah frame kamera, sejajar dengan tombol kontrol
- lebar dibatasi agar tidak menabrak tombol `Debug` dan `Pause`
- bentuk kapsul minimalis dengan titik warna, font kecil, dan background tone yang sedikit lebih tegas

### Debug Panel

Debug panel bersifat opsional dan disembunyikan default. Panel ini dipakai untuk observasi teknis:

- mode scanner
- status scan
- kandidat barcode terakhir
- alasan reject
- pending confirmation
- total scan terlihat
- ringkasan reject
- log event terbaru

Panel ini bukan elemen utama UX, tetapi berguna saat troubleshooting perangkat/barcode.

## Alur Interaksi Utama

1. Pengguna membuka aplikasi.
2. Aplikasi memuat sesi dan hasil scan dari `localStorage`.
3. Kamera diinisialisasi.
4. Pengguna mengarahkan barcode ke frame.
5. Sistem mendeteksi barcode dan memvalidasi format.
6. Sistem melakukan confirm scan sesuai rule barcode.
7. Jika valid dan belum ada di sesi aktif, item ditambahkan.
8. Statistik, riwayat, dan ringkasan sesi diperbarui.
9. Pengguna dapat kirim hasil ke WhatsApp, copy, export, atau pindah sesi.

## State UI yang Didukung

### Empty State

- total statistik 0
- list kosong
- empty state card tampil

### Scanning Active

- kamera aktif
- badge menampilkan `Ready`
- tombol pause tersedia

### Paused

- proses scan berhenti
- kamera bisa tetap aktif
- tombol berubah menjadi `Resume`

### Duplicate Scan

- toast warning tampil
- item tidak bertambah

### Cross-Session Conflict

- scan tetap bisa diterima
- toast memberi tahu resi sudah ada di sesi lain
- informasi bentrok disimpan untuk ditampilkan

### Camera Error / Recovery

- banner kamera tampil
- tombol recover muncul bila perlu
- pemulihan otomatis dicoba untuk beberapa kondisi track berhenti

## Bahasa Visual

- font: Plus Jakarta Sans
- gaya: soft glass, rounded card, warna terang
- warna brand: ink, ocean, aqua, mint, sand
- tone keseluruhan: operasional, bersih, ringan
- mendukung light mode dan dark mode dengan toggle manual
- komponen kritis seperti toast, tombol kontrol, dan modal tetap harus punya kontras aman di kedua tema
- komponen dinamis seperti kartu riwayat, badge, dan banner kamera juga harus diaudit per tema

## Keputusan Desain Terbaru

1. Status kamera dipindah dari header ke frame kamera.
2. Badge status dibuat minimalis dan label `Live` dihapus.
3. Info `Status kamera` di bawah frame dihapus untuk mengurangi kebisingan visual.
4. Kartu statistik dibuat lebih tenang dan fokus pada angka.
5. Tombol footer disederhanakan menjadi satu aksi utama.
6. Aksi destruktif dipusatkan pada konteks sesi, bukan footer global.
7. Tinggi frame kamera diperkecil agar viewport lebih efisien.
8. Animasi scanner diperjelas dengan garis dan glow bergerak.
9. Tema aplikasi dapat diganti manual antara light mode dan dark mode.
10. Dark mode memerlukan override spesifik untuk komponen operasional, tidak cukup hanya inverse warna global.
11. Komponen yang dibangun lewat JavaScript perlu class semantik agar dark mode bisa dirawat dengan aman.

## Catatan Lanjutan

Perbaikan desain yang masih mungkin dilakukan:

- menyamakan tone visual antara kartu sesi dan kartu riwayat
- membuat state disabled tombol lebih halus
- menambahkan indikator warna status badge berdasarkan kondisi kamera
- menyederhanakan modal agar lebih konsisten dengan gaya minimal saat ini
