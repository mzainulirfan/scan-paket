# Task List - PackageCounter

Dokumen ini mencatat status pekerjaan berdasarkan aplikasi yang sudah ada hari ini, bukan rencana awal yang generik.

## Sudah Selesai

- [x] Struktur aplikasi single-page berbasis `index.html` dan `app.js`
- [x] Styling mobile-first dengan Tailwind CDN dan custom brand color
- [x] Integrasi kamera dengan `getUserMedia`
- [x] Fallback scanner: `BarcodeDetector` lalu ZXing
- [x] Validasi barcode dasar
- [x] Cooldown scan dan mekanisme konfirmasi deteksi
- [x] Deteksi ekspedisi Shopee, JNE, dan J&T
- [x] Penyimpanan data scan di `localStorage`
- [x] Statistik total dan breakdown ekspedisi
- [x] Riwayat scan dengan empty state
- [x] Toast notification untuk event utama
- [x] Pause dan resume scanning
- [x] Manajemen sesi: buat, pilih, rename, hapus
- [x] Mode `Semua Sesi`
- [x] Pencarian resi atau ekspedisi
- [x] Copy ringkasan dan copy daftar resi
- [x] Export TXT dan CSV
- [x] Kirim ringkasan ke WhatsApp
- [x] Banner error/recovery kamera
- [x] Debug panel
- [x] Penyederhanaan footer menjadi satu tombol `Kirim WA`
- [x] Penyederhanaan UI scanner dan kartu statistik
- [x] Penyempurnaan frame scanner: lebih pendek dan animasi lebih jelas
- [x] Penyederhanaan toast/notifikasi menjadi lebih minimalis
- [x] Pemindahan toast ke bawah frame agar lebih dekat ke kontrol scanner
- [x] Penyesuaian toast: font lebih kecil dan background sedikit lebih menonjol
- [x] Perbaikan animasi scanner agar benar-benar bergerak di frame
- [x] Penggantian rename sesi dari popup browser ke modal internal
- [x] Penambahan dark mode dan light mode dengan toggle tersimpan
- [x] Penyederhanaan toggle tema menjadi ikon dan penguatan event untuk mobile
- [x] Perbaikan sinkronisasi warna dark mode pada toast, tombol scan, dan modal WhatsApp
- [x] Audit menyeluruh dark mode untuk kartu riwayat, badge dinamis, banner kamera, debug panel, dan semua modal
- [x] Pemisahan toast copy dari toast scanner

## Sedang Menjadi Fokus

- [x] menyelaraskan dokumentasi dengan kondisi aplikasi terbaru
- [ ] merapikan wording UI agar lebih konsisten
- [ ] menilai ulang elemen yang masih terasa redundant di layar mobile

## Backlog Prioritas Tinggi

- [ ] uji aplikasi di perangkat Android nyata
- [ ] uji aplikasi di Safari iPhone
- [ ] review perilaku kamera saat app dibuka dari file lokal dibanding localhost/https
- [ ] tambahkan indikator visual status badge berdasarkan state kamera
- [ ] rapikan teks dan state disabled pada tombol-tombol aksi
- [ ] audit ulang alur modal reset sesi dan modal WhatsApp

## Backlog Prioritas Menengah

- [ ] pertimbangkan hapus atau sembunyikan debug panel di mode produksi
- [ ] tambah opsi konfigurasi nomor WhatsApp tanpa edit kode
- [ ] tambah kemampuan hapus satu resi dalam sesi
- [ ] tambah filter selain pencarian teks
- [ ] pertimbangkan arsip atau merge sesi
- [ ] tambah sorting riwayat bila diperlukan operasional

## Backlog Prioritas Rendah

- [ ] pertimbangkan PWA/installable mode
- [ ] pertimbangkan offline backup/export otomatis
- [ ] pertimbangkan sinkronisasi cloud

## Catatan Teknis

- tombol `Hapus Sesi` sekarang menjadi aksi destruktif utama
- tombol `Bersihkan Data` sudah dihapus dari footer
- badge status dipindah ke frame kamera
- info `Status kamera` di bawah frame sudah dihapus untuk menyederhanakan UI
- kartu ringkasan sudah diubah ke gaya minimalis
- setiap selesai coding, `desain.md`, `requirement.md`, dan `task.md` wajib ikut diperiksa dan diperbarui bila relevan

## Definition of Done untuk Iterasi Berikutnya

- perubahan UI tetap tidak merusak alur scan
- state sesi dan statistik tetap konsisten
- aksi export, copy, dan WhatsApp tetap berjalan
- tidak muncul error JavaScript baru pada penggunaan normal
- tampilan tetap nyaman di viewport mobile sempit
