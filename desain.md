# Dokumen Desain UI/UX - Aplikasi Scan Barcode Resi

## Identitas Aplikasi

**Nama Aplikasi (Sementara):** PackageCounter / Scan & Count Resi

**Tujuan Desain:** Membuat antarmuka yang sederhana, cepat, dan dapat diandalkan untuk menghitung paket melalui scan barcode resi tanpa kesalahan hitung.

**Target Pengguna:** 
- Karyawan bagian packing/fulfillment
- Pengguna menggunakan smartphone (iOS/Android)
- Bekerja di lingkungan yang dinamis dan cepat
- Kemampuan teknis minimal hingga menengah

**Masalah yang Diselesaikan:**
- Kesalahan hitung manual pada paket
- Paket terhitung lebih dari satu kali
- Paket terlewatkan saat proses penghitungan
- Proses penghitungan yang lambat dan tidak efektif

---

## Prinsip Desain

1. **Mobile First** - Dioptimalkan untuk layar kecil dengan teks besar dan tombol mudah diklik
2. **Minimalist** - UI sederhana tanpa elemen yang tidak perlu
3. **Jelas & Intuitif** - Setiap aksi langsung terlihat hasilnya
4. **Responsive** - Bekerja baik di berbagai ukuran layar mobile
5. **Cepat Digunakan** - Alur scan ke hasil hanya perlu beberapa detik
6. **Umpan Balik Instant** - Notifikasi visual untuk setiap aksi

---

## Struktur Layout Mobile

### 1. Header (Fixed Top)
```
┌─────────────────────┐
│ PackageCounter      │  (Judul app + logo sederhana)
│ Status: Siap Scan   │  (Indikator status kamera)
└─────────────────────┘
```

### 2. Area Scanner (Responsive)
```
┌──────────────────────┐
│  📷 AREA SCAN        │  (Card dengan border dashed)
│  ┌────────────────┐  │
│  │                │  │
│  │  Video Stream  │  │
│  │   (Kamera)     │  │
│  │                │  │
│  └────────────────┘  │
│ Arahkan barcode resi │  (Teks panduan)
│   ke area scan       │
└──────────────────────┘
```

### 3. Notifikasi Toast/Alert
```
┌──────────────────────┐
│ ✓ Paket berhasil     │
│   dihitung           │
└──────────────────────┘
(atau)
┌──────────────────────┐
│ ⚠ Paket sudah        │
│   dihitung           │
└──────────────────────┘
```

### 4. Kartu Statistik (Statistics Cards)
```
┌─────────────────────────────────────┐
│ Total Paket                         │
│          125                        │  (Angka besar, bold)
├─────────────────────────────────────┤
│ Shopee: 45 │ JNE: 30 │ J&T: 25    │
├─────────────────────────────────────┤
│ Lainnya: 25                         │
└─────────────────────────────────────┘
```

### 5. Daftar Resi (Scanned Items List)
```
┌─────────────────────────────────────┐
│ 📋 Resi Terscan (125)               │
├─────────────────────────────────────┤
│ JNE000123456789                     │
│ Ekspedisi: JNE | 14:23:45           │
│ ✓ Berhasil dihitung                 │
├─────────────────────────────────────┤
│ SHOPEE123456789                     │
│ Ekspedisi: Shopee | 14:23:40        │
│ ✓ Berhasil dihitung                 │
├─────────────────────────────────────┤
│ [Scroll untuk lebih banyak]         │
└─────────────────────────────────────┘
```

### 6. Footer / Action Buttons
```
┌─────────────────────────────────────┐
│  [Bersihkan Data]  [Lihat Detail]    │
└─────────────────────────────────────┘
```

---

## Detail Komponen UI

### A. Header Component
- **Background:** Warna brand (primary color) - biru atau ungu
- **Tinggi:** 60px (fixed)
- **Teks:** Judul app + indikator status kamera (✓ Siap / ⚠ Error)
- **Font:** Semibold 18px untuk judul
- **Padding:** 12px horizontal

### B. Scanner Frame
- **Border:** Dashed border, warna abu-abu muda (border-dashed, border-2)
- **Background:** Warna gelap semi-transparan untuk kontras dengan video stream
- **Aspek Rasio:** 1:1.4 (landscape mobile default)
- **Max Height:** 50% dari viewport height (tidak terlalu besar)
- **Video Element:** Fill area frame dengan object-fit: cover
- **Teks Panduan:** Warna terang, ukuran 14px, positioning di bawah frame
- **Spacing:** Padding 16px dari edge layar

### C. Statistics Card
- **Layout:** Grid responsive (1 column untuk total, 4 columns untuk breakdown)
- **Background:** Warna netral putih atau abu-abu sangat muda
- **Border:** Subtle shadow atau border tipis
- **Highlight Total:** Angka besar (32px bold), text-primary-color
- **Sub-stats:** Text 14px, text muted gray
- **Padding:** 16px per card
- **Spacing:** 12px antar section

### D. Scanned Items List
- **Item Card:**
  - Background putih dengan subtle border
  - Padding 12px
  - Margin bottom 8px
  - Border radius 8px
  
- **Konten Item:**
  - Baris 1: Nomor resi (bold, 16px)
  - Baris 2: "Ekspedisi: [Nama] | Waktu: [Jam]" (gray, 12px)
  - Baris 3: Icon + "✓ Berhasil dihitung" (hijau, 12px)

### E. Notifikasi Toast
- **Durasi:** 3-4 detik auto-hide
- **Position:** Top-center atau bottom-center
- **Sukses:** Background hijau (#10b981), icon checkmark
- **Warning:** Background kuning (#f59e0b), icon warning
- **Padding:** 12px 16px
- **Border Radius:** 8px
- **Font:** 14px semibold

### F. Tombol Action
- **Primary Button:** Background brand-color, text putih, padding 12px 24px
- **Secondary Button:** Border brand-color, text brand-color
- **Ukuran Font:** 14px
- **Border Radius:** 6px
- **Min Height:** 44px (touch-friendly)

---

## Alur Interaksi Scan Barcode

```
1. User membuka aplikasi
   ↓
2. Kamera aktif, frame scanner tampil
   ↓
3. User arahkan barcode ke area scan
   ↓
4. Sistem mendeteksi barcode & dekode
   ↓
5. Cek database (localStorage):
   - Jika BARU → Tampil notifikasi "Berhasil dihitung"
   - Jika DUPLIKAT → Tampil notifikasi "Sudah dihitung"
   ↓
6. Update statistik & list resi
   ↓
7. Lanjut scan berikutnya (kamera tetap aktif)
```

---

## State Tampilan (UI States)

### 1. **Initial/Empty State**
- Frame scanner aktif dengan border dashed
- Semua card statistik menampilkan "0"
- List resi kosong
- Teks placeholder: "Belum ada paket yang terscan. Mulai scan resi untuk menambahkan paket."

### 2. **Scan Berhasil**
- Toast notification: "✓ Paket berhasil dihitung" (hijau)
- Item baru muncul di list
- Statistik terupdate
- Kamera tetap aktif

### 3. **Scan Duplikat**
- Toast notification: "⚠ Paket sudah pernah dihitung" (kuning)
- Item tidak ditambahkan ke list
- Statistik tidak berubah
- Kamera tetap aktif untuk scan lanjutan

### 4. **Kamera Tidak Aktif/Error**
- Header menampilkan: "⚠ Kamera tidak aktif"
- Frame scanner menampilkan error message
- Tombol "Aktifkan Kamera Ulang"
- User guide untuk izin akses kamera

### 5. **Data Sudah Direset**
- Semua statistik kembali ke 0
- List resi kosong
- Tampil pesan konfirmasi: "Data sudah dihapus"
- Kamera siap untuk scan baru

### 6. **List Resi Penuh**
- Scroll container aktif
- Item paling terbaru di atas
- Loading indicator jika scan banyak

---

## Contoh Struktur Halaman

```html
<!DOCTYPE html>
<html>
<head>
  <title>PackageCounter</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!-- Tailwind CSS -->
</head>
<body class="bg-gray-50">
  
  <!-- Header -->
  <header class="fixed top-0 left-0 right-0 bg-blue-600 text-white">
    <div class="flex justify-between items-center p-3">
      <h1 class="text-lg font-bold">📦 PackageCounter</h1>
      <span class="text-sm" id="statusIndicator">✓ Siap Scan</span>
    </div>
  </header>

  <!-- Main Content -->
  <main class="pt-20 pb-32 px-4 max-w-md mx-auto">
    
    <!-- Scanner Frame -->
    <div class="mb-6">
      <div class="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-black h-64">
        <video id="videoStream" class="w-full h-full object-cover"></video>
      </div>
      <p class="text-center text-gray-600 text-sm mt-2">
        Arahkan barcode resi ke area scan
      </p>
    </div>

    <!-- Notification Toast -->
    <div id="notification" class="hidden fixed top-24 left-4 right-4 max-w-sm mx-auto 
         bg-green-500 text-white p-3 rounded-lg shadow-lg text-center">
      ✓ Paket berhasil dihitung
    </div>

    <!-- Statistics Cards -->
    <div class="mb-6 bg-white rounded-lg shadow p-4">
      <div class="text-center mb-4">
        <p class="text-gray-600 text-sm">Total Paket</p>
        <p class="text-4xl font-bold text-blue-600" id="totalCount">0</p>
      </div>
      <div class="grid grid-cols-2 gap-2 text-center text-sm">
        <div><p class="text-gray-600">Shopee</p><p class="text-lg font-semibold">0</p></div>
        <div><p class="text-gray-600">JNE</p><p class="text-lg font-semibold">0</p></div>
        <div><p class="text-gray-600">J&T</p><p class="text-lg font-semibold">0</p></div>
        <div><p class="text-gray-600">Lainnya</p><p class="text-lg font-semibold">0</p></div>
      </div>
    </div>

    <!-- Scanned Items List -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold mb-3">📋 Resi Terscan</h2>
      <div id="itemsList" class="space-y-2">
        <!-- Items akan ditambahkan di sini -->
      </div>
    </div>

  </main>

  <!-- Footer Buttons -->
  <footer class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
    <div class="flex gap-3 max-w-md mx-auto">
      <button class="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold">
        Bersihkan Data
      </button>
      <button class="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold">
        Lihat Detail
      </button>
    </div>
  </footer>

</body>
</html>
```

---

## Rekomendasi Warna & Gaya Visual (Tailwind CSS)

### Palet Warna Utama
- **Primary Color:** `bg-blue-600` (untuk header, button utama)
- **Success:** `bg-green-500` (notifikasi sukses)
- **Warning:** `bg-yellow-500` (notifikasi duplikat)
- **Error:** `bg-red-500` (untuk action destruktif)
- **Background:** `bg-gray-50` (latar belakang umum)
- **Card:** `bg-white` (untuk card/section)
- **Text Muted:** `text-gray-600` (untuk secondary text)

### Font & Typography
- **Header/Title:** Font weight `font-bold`, size `text-lg`
- **Subheading:** Font weight `font-semibold`, size `text-base`
- **Body Text:** Font weight `font-normal`, size `text-sm`
- **Large Numbers:** Font weight `font-bold`, size `text-3xl` atau `text-4xl`

### Spacing & Border Radius
- **Padding Card:** `p-4` (16px)
- **Margin Items:** `mb-4` atau `mb-6`
- **Border Radius:** `rounded-lg` (8px) untuk card, `rounded-none` untuk button

### Interactive Elements
- **Button:** Min height `py-3` (12px vertical padding), `rounded-lg`
- **Touch Target:** Minimal 44px height untuk kemudahan klik
- **Shadow:** Gunakan `shadow` untuk depth, jangan berlebihan
- **Hover State:** Subtle opacity change atau color darken

### Responsive Adjustments
- **Max Width:** `max-w-md` untuk content agar tidak terlalu lebar
- **Padding:** `px-4` untuk horizontal spacing
- **Grid:** `grid-cols-2` atau `grid-cols-4` untuk statistik breakdown
- **Video Frame:** Gunakan responsive height dengan max constraint

---

## Catatan Desain Lanjutan

1. **Kenyamanan Mata:** Jangan gunakan warna terlalu cerah atau kontras tinggi untuk background
2. **Aksesibilitas:** Pastikan teks memiliki contrast ratio minimal 4.5:1 dengan background
3. **Performance:** Icon gunakan emoji atau SVG inline, jangan image external
4. **Orientasi:** Dukung portrait dan landscape dengan graceful
5. **Dark Mode:** Optional untuk versi selanjutnya
6. **Animation:** Minimal, hanya untuk transisi notifikasi atau item muncul
7. **Font Size:** Minimal 14px untuk body text agar mudah dibaca di mobile

---

