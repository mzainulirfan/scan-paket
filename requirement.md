# Dokumen Kebutuhan - PackageCounter

## 1. Tujuan Produk

PackageCounter dipakai untuk menghitung paket berbasis barcode/resi secara cepat di browser mobile, dengan penyimpanan lokal dan pengelolaan per sesi.

Tujuan utama:

- mempercepat proses scan paket
- mencegah hitung ganda dalam sesi aktif
- memisahkan hasil scan per sesi kerja
- memberi rekap yang mudah dibagikan

## 2. Scope Aplikasi Saat Ini

Versi saat ini mencakup:

- web app HTML + Tailwind + JavaScript
- scan barcode via `BarcodeDetector` bila tersedia
- fallback scan via ZXing
- penyimpanan lokal dengan `localStorage`
- manajemen multi-sesi
- mode lihat sesi aktif atau semua sesi
- pencarian resi/ekspedisi
- export TXT dan CSV
- copy ringkasan dan copy daftar resi
- kirim ringkasan ke WhatsApp
- debug panel
- recovery kamera dasar
- toggle light mode dan dark mode yang disimpan lokal

Di luar scope saat ini:

- backend/server
- sinkronisasi cloud
- autentikasi user
- database permanen
- multi-user real-time
- input resi manual
- edit atau hapus item scan individual
- PWA/installable packaging

## 3. Kebutuhan Fungsional

### FR-1 Akses Kamera

- aplikasi harus mencoba mengakses kamera belakang perangkat
- jika izin ditolak, aplikasi harus memberi panduan dan opsi coba lagi
- jika browser tidak mendukung kamera, aplikasi harus menampilkan pesan error yang jelas

### FR-2 Scanning Barcode

- aplikasi harus mendukung scan `code_128`, `code_39`, dan `qr_code`
- aplikasi harus menggunakan `BarcodeDetector` saat tersedia
- aplikasi harus fallback ke ZXing bila native detector tidak tersedia
- proses scan harus berjalan terus selama mode tidak dipause

### FR-3 Validasi Barcode

- barcode harus dinormalisasi ke uppercase dan trim
- barcode harus lolos validasi panjang minimum dan maksimum
- barcode hanya boleh berisi karakter yang diizinkan
- prefix non-resi tertentu harus ditolak

### FR-4 Konfirmasi Scan

- resi umum memerlukan konfirmasi lebih dari satu deteksi
- resi dengan pattern ekspedisi kuat bisa dipercepat
- scan yang masih dalam cooldown tidak boleh langsung dihitung ulang

### FR-5 Deteksi Ekspedisi

- aplikasi harus mengenali Shopee, JNE, dan J&T berdasarkan pattern resi
- jika tidak cocok, item dimasukkan ke kategori `Lainnya`

### FR-6 Manajemen Multi-Sesi

- pengguna harus bisa membuat sesi baru
- pengguna harus bisa berpindah sesi
- pengguna harus bisa rename sesi melalui modal internal aplikasi
- pengguna harus bisa menghapus sesi aktif
- aplikasi harus menyediakan mode `Semua Sesi`

### FR-7 Penyimpanan Data

- data scan dan daftar sesi harus disimpan di `localStorage`
- state minimal yang disimpan:
  - daftar scan
  - daftar sesi
  - `currentSessionId`
  - `viewMode`

### FR-8 Riwayat Scan

- daftar resi harus tampil berdasarkan scope yang sedang dilihat
- riwayat harus bisa dicari berdasarkan resi atau ekspedisi
- list harus mendukung penambahan bertahap untuk jumlah item besar

### FR-9 Konflik Antar Sesi

- jika resi yang sama sudah ada di sesi lain, aplikasi harus memberi tahu pengguna
- scan pada sesi aktif tetap bisa diterima
- informasi bentrok harus bisa muncul di list dan ringkasan/export

### FR-10 Statistik

- aplikasi harus menampilkan total scan yang terlihat
- aplikasi harus menghitung breakdown Shopee, JNE, J&T, dan Lainnya
- statistik harus berubah sesuai mode sesi aktif atau semua sesi

### FR-11 Export dan Copy

- pengguna harus bisa download daftar dalam format TXT
- pengguna harus bisa download daftar dalam format CSV
- pengguna harus bisa copy ringkasan statistik
- pengguna harus bisa copy daftar resi

### FR-12 WhatsApp Sharing

- pengguna harus bisa membuka WhatsApp dengan ringkasan scan
- jika browser mendukung file share, file TXT dicoba ikut dibagikan
- jika tidak didukung, fallback ke teks tetap harus berjalan

### FR-13 Kontrol Scan

- pengguna harus bisa pause dan resume proses scan
- saat tab tersembunyi, scanning harus dihentikan
- saat tab kembali aktif, scanning harus bisa dilanjutkan otomatis bila memungkinkan

### FR-14 Feedback UI

- aplikasi harus menampilkan toast untuk event penting
- aplikasi harus menampilkan banner kamera untuk error atau recovery
- badge status kecil di frame kamera harus menunjukkan status singkat
- aksi copy harus menampilkan feedback sukses/gagal yang terpisah dari toast scanner

### FR-15 Theme Mode

- pengguna harus bisa mengganti light mode dan dark mode secara manual
- pilihan tema harus disimpan di browser
- perubahan tema tidak boleh mengganggu keterbacaan area scan dan kontrol utama
- komponen statis dan dinamis harus tetap terbaca konsisten di kedua tema

## 4. Kebutuhan Non-Fungsional

### NFR-1 Mobile First

- layout harus nyaman di layar smartphone
- tombol harus touch-friendly
- tidak boleh ada horizontal scroll pada penggunaan normal

### NFR-2 Performa

- halaman harus ringan karena dijalankan langsung di browser mobile
- proses render list harus tetap terkontrol saat item banyak
- frame processing tidak boleh agresif sampai mengganggu kelancaran UI

### NFR-3 Robustness

- aplikasi harus tetap usable walau kamera gagal aktif
- aplikasi harus menangani permission denied, insecure origin, dan track ended
- barcode invalid harus ditolak tanpa membuat aplikasi crash

### NFR-4 Persistensi Lokal

- data harus tetap ada setelah reload selama belum dihapus oleh pengguna
- migrasi state lama harus tetap aman bila memungkinkan

### NFR-5 Kompatibilitas Browser

- target utama: Chrome/Chromium Android
- target penting kedua: Safari iOS
- aplikasi harus tetap memiliki fallback ketika fitur scanning native tidak tersedia

## 5. Struktur Data Aktual

Kunci penyimpanan:

- `packageCounter_scans_v1`

State utama:

```js
{
  scans: [
    {
      id: "unik",
      resi: "JX123...",
      ekspedisi: "J&T",
      timestamp: 1710000000000,
      rawValue: "JX123...",
      sessionId: "session-id"
    }
  ],
  sessions: [
    {
      id: "session-id",
      name: "Sesi 23/05 10:30",
      createdAt: 1710000000000
    }
  ],
  currentSessionId: "session-id",
  viewMode: "session"
}
```

## 6. Acceptance Criteria Ringkas

- kamera dapat diinisialisasi pada perangkat yang mendukung
- scan valid menambah item baru pada sesi aktif
- scan duplikat pada sesi aktif tidak menambah item
- bentrok lintas sesi terdeteksi dan diberi warning
- statistik selalu konsisten dengan scope tampilan
- sesi dapat dibuat, dipilih, di-rename, dan dihapus
- daftar dapat dicari, disalin, dan diexport
- ringkasan dapat dibagikan ke WhatsApp
- UI tetap usable saat kamera gagal aktif

## 7. Batasan Saat Ini

- belum ada sinkronisasi lintas perangkat
- belum ada manual input resi
- belum ada hapus item per resi
- belum ada merge sesi
- belum ada sorting/filter lanjutan selain pencarian teks
- nomor WhatsApp tujuan masih statis di konfigurasi

## 8. Prioritas Pengembangan Berikutnya

1. uji lapangan di perangkat Android dan iPhone
2. perbaikan UX sesi dan aksi destruktif
3. penguatan ekspedisi detection rule
4. peningkatan visual state kamera dan recovery
5. evaluasi kebutuhan hapus item individual
