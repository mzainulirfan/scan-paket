# Dokumen Kebutuhan (Requirements) - Aplikasi Scan Barcode Resi

## 1. Latar Belakang Masalah

**Kondisi Saat Ini:**
- Proses penghitungan paket dilakukan secara manual
- Sering terjadi kesalahan hitung yang menyebabkan:
  - Paket terhitung lebih dari satu kali (duplikat)
  - Paket terlewatkan dan tidak tercatat
  - Perlu penghitungan ulang yang menghabiskan waktu
- Proses menjadi tidak efektif dan mengurangi produktivitas

**Dampak Bisnis:**
- Inventory tidak akurat
- Kepuasan pelanggan menurun akibat kesalahan pengiriman
- Proses packing/fulfillment menjadi lebih lambat
- Biaya operasional meningkat akibat penghitungan ulang

---

## 2. Tujuan Aplikasi

1. **Otomasi penghitungan paket** melalui scanning barcode/resi
2. **Mencegah duplikasi** - Sistem akan mendeteksi dan mencegah paket yang sama discan lebih dari sekali
3. **Meningkatkan akurasi** - Eliminasi kesalahan manual dengan proses otomatis
4. **Meningkatkan efisiensi** - Proses penghitungan lebih cepat dan real-time
5. **Kemudahan akses** - Bisa digunakan langsung di smartphone tanpa install aplikasi
6. **Tracking real-time** - Laporan statistik paket tersegmentasi per ekspedisi/platform

---

## 3. Scope Versi Awal (MVP)

### Yang Termasuk:
- ✅ Frontend web sederhana (HTML, CSS, JavaScript)
- ✅ Integrasi kamera smartphone (camera API)
- ✅ Scanning barcode/resi (menggunakan library barcode scanner)
- ✅ Penyimpanan data temporary (localStorage)
- ✅ Tampilan statistik paket
- ✅ List resi yang terscan
- ✅ Validasi duplikat resi
- ✅ Notifikasi scan berhasil/duplikat
- ✅ Reset/bersihkan data
- ✅ Mobile-responsive UI dengan Tailwind CSS

### Yang Tidak Termasuk (Versi Selanjutnya):
- ❌ Backend/Server
- ❌ Database permanent
- ❌ User authentication/login
- ❌ Sync data ke cloud
- ❌ Export report PDF
- ❌ Multi-user/session management
- ❌ Dark mode UI
- ❌ Manual entry resi (hanya scan)
- ❌ Pagination/pagination virtual untuk list besar
- ❌ Advanced barcode format support (hanya QR Code & Code128 dulu)

---

## 4. Fitur Utama (Main Features)

### Feature 1: Scan Barcode Resi
**Deskripsi:**
- Aplikasi mengakses kamera smartphone untuk scanning barcode/resi
- Menampilkan frame area scan dengan border yang jelas
- Otomatis mendeteksi dan decode barcode

**Acceptance Criteria:**
- Kamera dapat diaktifkan saat aplikasi dibuka
- User dapat melihat video stream di area scan
- Barcode terdeteksi saat berada di dalam frame

### Feature 2: Notifikasi Scan Berhasil
**Deskripsi:**
- Menampilkan notifikasi visual saat scan berhasil
- Resi baru ditambahkan ke daftar
- Statistik otomatis terupdate

**Acceptance Criteria:**
- Toast notification muncul selama 3-4 detik
- Pesan: "✓ Paket berhasil dihitung"
- Item langsung muncul di list resi

### Feature 3: Deteksi Duplikat Resi
**Deskripsi:**
- Sistem mendeteksi jika resi yang sama discan lagi
- Mencegah penambahan item duplikat ke list
- Menampilkan warning kepada user

**Acceptance Criteria:**
- Toast warning muncul: "⚠ Paket sudah pernah dihitung"
- Resi tidak ditambahkan ke list yang sudah ada
- Statistik tidak berubah
- List duplikat dicatat (optional untuk debug)

### Feature 4: Daftar Resi Terscan
**Deskripsi:**
- Menampilkan semua resi yang telah discan
- Setiap item menampilkan informasi detail
- List scrollable jika banyak item

**Acceptance Criteria:**
- Setiap item menampilkan: nomor resi, ekspedisi, waktu scan, status
- Item terbaru muncul di atas (descending order)
- List dapat di-scroll jika melebihi viewport height
- Tampilan placeholder saat list kosong

### Feature 5: Statistik Paket Otomatis
**Deskripsi:**
- Sistem menghitung total paket secara real-time
- Mengelompokkan paket berdasarkan ekspedisi/platform

**Acceptance Criteria:**
- Total paket terupdate setiap kali scan berhasil
- Breakdown per ekspedisi: Shopee, JNE, J&T, Lainnya
- Angka statistik prominent dan mudah dibaca

### Feature 6: Identifikasi Ekspedisi
**Deskripsi:**
- Sistem dapat mengenali ekspedisi dari format resi (jika memungkinkan)
- Alternatif: User pilih ekspedisi saat scan atau manual

**Acceptance Criteria:**
- Format resi tertentu otomatis teridentifikasi
- Fallback ke "Lainnya" jika tidak teridentifikasi
- User bisa override ekspedisi jika salah

### Feature 7: Reset/Bersihkan Data
**Deskripsi:**
- Tombol untuk menghapus semua data scan
- Konfirmasi sebelum delete untuk mencegah aksi tidak sengaja

**Acceptance Criteria:**
- Tombol "Bersihkan Data" tersedia di footer
- Konfirmasi dialog muncul sebelum delete
- Semua data (list, statistik) kembali ke state awal
- Kamera tetap aktif setelah reset

### Feature 8: Indikator Status Kamera
**Deskripsi:**
- Menampilkan indikator apakah kamera aktif atau error
- User tahu kondisi kamera real-time

**Acceptance Criteria:**
- Header menampilkan: "✓ Siap Scan" atau "⚠ Kamera Error"
- Tombol retry jika kamera error
- Placeholder message jika kamera belum diaktifkan

### Feature 9: Tampilan Kosong (Empty State)
**Deskripsi:**
- Menampilkan pesan friendly saat belum ada scan
- Panduan awal untuk user baru

**Acceptance Criteria:**
- Statistik menampilkan "0"
- List menampilkan pesan: "Belum ada paket yang terscan"
- Instruksi: "Mulai dengan mengarahkan barcode resi ke area scan"

### Feature 10: Mobile-Optimized UI
**Deskripsi:**
- Interface dioptimalkan untuk tampilan mobile
- Responsive dan mudah digunakan dengan satu tangan

**Acceptance Criteria:**
- Layout beradaptasi dengan ukuran layar berbeda
- Touch target minimal 44x44px
- Tidak ada horizontal scroll
- Font readable tanpa zoom

---

## 5. Fitur yang Belum Dikerjakan Dulu

Fitur-fitur di bawah ini akan dikerjakan di versi selanjutnya:
1. **Manual Entry Resi** - User bisa input resi tanpa scan
2. **Edit/Delete Item Individual** - Bisa hapus item tertentu dari list
3. **Export Data** - Download list resi dalam format CSV/PDF
4. **Cloud Sync** - Backup dan sinkronisasi data ke server
5. **User Accounts** - Login dan multi-user support
6. **Advanced Barcode Format** - Barcode 1D lanjutan, DataMatrix, dll
7. **Barcode History** - Riwayat scan per user dengan timestamp detail
8. **Analytics Dashboard** - Dashboard dengan grafik dan insight
9. **Offline Mode** - Sync saat connection kembali
10. **Dark Mode UI** - Tema gelap untuk mata yang nyaman

---

## 6. Kebutuhan Fungsional (Functional Requirements)

### FR-1: Akses & Aktivasi Kamera
- Aplikasi meminta izin akses kamera saat pertama kali dibuka
- User dapat mengaktifkan/menonaktifkan kamera
- Video stream ditampilkan real-time di frame scan

### FR-2: Scanning & Decoding Barcode
- Aplikasi dapat mendeteksi barcode dalam frame
- Mendukung format: QR Code, Code128, Code39 (minimum)
- Waktu decode: < 1 detik (responsif)
- Hasil scan otomatis diproses tanpa user action

### FR-3: Penyimpanan Data Scan
- Data scan disimpan di localStorage browser
- Format: Array of objects dengan struktur: `{ id, resi, ekspedisi, timestamp, status }`
- Data persist selama session atau sampai di-reset

### FR-4: Validasi Resi Duplikat
- Sistem check apakah resi sudah ada di daftar
- Comparison case-insensitive (format resi di-normalize)
- Duplikat tidak ditambahkan ke list

### FR-5: Penghitungan Statistik
- Total count = jumlah item di list
- Per-ekspedisi count berdasarkan mapping format resi
- Statistik terupdate real-time

### FR-6: Notifikasi User
- Toast notification untuk berbagai event:
  - Scan berhasil: "✓ Paket berhasil dihitung"
  - Duplikat: "⚠ Paket sudah pernah dihitung"
  - Error: "❌ Error scanning barcode"
- Durasi notifikasi: 3-4 detik auto-dismiss

### FR-7: Reset Data
- Tombol reset menghapus semua data scan
- Konfirmasi sebelum eksekusi
- Reset tidak menutup aplikasi, kamera tetap aktif

### FR-8: Responsive UI
- Layout adaptatif untuk viewport width 320px - 768px
- Touch-friendly dengan elemen besar dan jarak spacing
- Tidak ada horizontal scroll

---

## 7. Kebutuhan Non-Fungsional (Non-Functional Requirements)

### NFR-1: Performance
- Load time halaman < 2 detik
- Render item list < 100ms
- Decode barcode < 1 detik
- Smooth scrolling tanpa jank

### NFR-2: Kompatibilitas Browser
- Chrome/Chromium (Android) - Priority
- Safari (iOS) - Priority
- Firefox - Secondary
- Edge - Secondary

### NFR-3: Ukuran File
- Total bundle size < 500KB (dengan dependencies)
- Cache busting untuk update

### NFR-4: Aksesibilitas
- Contrast ratio minimal 4.5:1
- Readable tanpa magnification untuk ukuran standar
- Error message jelas dan actionable

### NFR-5: Security (Basic)
- Data hanya stored di localStorage (tidak dikirim ke server)
- Tidak ada sensitive data transmission
- XSS protection (sanitize input jika ada)

### NFR-6: Battery Life
- Tidak drain baterai secara signifikan
- Optimize video stream processing
- Auto-pause kamera jika tab tidak aktif

### NFR-7: Robustness
- Graceful error handling untuk camera permission denied
- Fallback UI jika scanning tidak tersedia
- Prevent crashes dari malformed barcode

---

## 8. Data yang Perlu Disimpan Sementara (Session Storage)

### Data Structure di localStorage:

```javascript
{
  "packageCounter_scans": [
    {
      id: "uuid-1",
      resi: "JNE000123456789",
      ekspedisi: "JNE",
      timestamp: 1620000000000,
      status: "success",
      rawBarcode: "..."
    },
    {
      id: "uuid-2",
      resi: "SHOPEE123456789",
      ekspedisi: "Shopee",
      timestamp: 1620000001000,
      status: "success",
      rawBarcode: "..."
    }
  ]
}
```

### Breakdown Per Field:
- **id:** Unique identifier (UUID atau timestamp-based)
- **resi:** Nomor resi hasil scan/decode
- **ekspedisi:** Jenis ekspedisi/platform terdeteksi
- **timestamp:** Waktu scan dalam milliseconds
- **status:** "success" (berhasil scan) atau "duplicate" (sudah ada)
- **rawBarcode:** Data barcode asli untuk referensi

---

## 9. Validasi Resi Duplikat

### Strategi Validasi:
1. **Exact Match** - Compare resi hasil decode dengan semua resi di list
2. **Normalization** - Konversi ke uppercase, trim whitespace
3. **Format Check** - Optional: validate resi format sesuai ekspedisi

### Algoritma:
```
FUNCTION isBarcodeExists(resi):
  normalize_resi = resi.toUpperCase().trim()
  FOR each item IN localStorage.scans:
    IF item.resi.toUpperCase().trim() == normalize_resi:
      RETURN TRUE (sudah ada)
  RETURN FALSE (baru)
END
```

### Accuracy:
- False positive prevention: Jangan gampang anggap duplikat
- False negative prevention: Pastikan exact match before allow duplicate
- Case-insensitive comparison

---

## 10. Kebutuhan Mobile Browser

### Requirement Khusus Mobile:
1. **Viewport Meta Tag:** `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
2. **Screen Orientation:** Support portrait & landscape gracefully
3. **Status Bar:** Aplikasi responsive meskipun ada status bar/notch
4. **Bottom Navigation:** Aplikasi usable dengan presence Android bottom nav
5. **Touch Events:** Responsif terhadap touch, swipe, pinch jika relevan
6. **WebRTC:** Camera access via getUserMedia API

### Browser API Dependencies:
- `navigator.mediaDevices.getUserMedia()` - Camera access
- `Canvas API` - For barcode detection from video frames
- `localStorage API` - Data persistence
- `Date API` - Timestamp recording

---

## 11. Catatan Penggunaan Kamera

### Permission Handling:
```
1. Aplikasi request camera permission saat load
2. Jika user allow:
   - Kamera aktif, stream tampil di frame
   - Indikator "✓ Siap Scan" di header
3. Jika user deny:
   - Tampil error message
   - Tombol "Aktifkan Kamera Ulang"
   - Instruksi untuk enable di settings
```

### Camera Lifecycle:
- **OnMount:** Request permission, inisialisasi camera
- **OnActive:** Video stream berjalan
- **OnUnmount:** Stop stream dan close camera
- **OnError:** Graceful fallback dan user notification

### Performance Considerations:
- Optimize video resolution untuk balance antara quality & performance
- Process frame setiap N millisecond (debounce) untuk prevent lag
- Stop processing saat tab tidak aktif

---

## 12. Batasan Sistem Versi Awal

### Hardware Limitations:
- ⚠️ Kamera hanya di devices yang support getUserMedia API
- ⚠️ Performance tergantung CPU device (older device mungkin lag)
- ⚠️ Battery usage significant untuk continuous video streaming

### Software Limitations:
- ⚠️ Barcode format support terbatas (QR, Code128, Code39 saja)
- ⚠️ Offline only - tidak ada sync/backup ke server
- ⚠️ Data terbatas di localStorage capacity (biasanya ~5-10MB)
- ⚠️ Tidak support automatic ekspedisi detection untuk semua format

### Browser Support:
- ⚠️ Tidak support: IE11, Opera Mini, sangat old browser
- ⚠️ iOS Safari: Mungkin ada limitation pada camera permission
- ⚠️ HTTP vs HTTPS: Camera API hanya di HTTPS (atau localhost)

### UI/UX Limitations:
- ⚠️ No offline mode untuk sync
- ⚠️ Tidak bisa clear browser cache automatically
- ⚠️ Tidak ada visual feedback untuk performance issue

---

## 13. Acceptance Criteria (Overall)

✅ Aplikasi dapat buka dan menampilkan frame scanner  
✅ User dapat scan barcode dan terdeteksi dengan benar  
✅ Statistik terupdate real-time setelah scan  
✅ Notifikasi muncul untuk sukses/duplikat  
✅ Duplikat tidak ditambahkan ke list  
✅ List resi menampilkan item dengan info lengkap  
✅ Reset button berfungsi dan meminta konfirmasi  
✅ UI responsive dan mudah digunakan di mobile  
✅ Tidak ada error/crash saat proses normal  
✅ Kamera permission handling user-friendly  

---

## 14. Definition of Done

1. ✅ Code sesuai dengan requirement
2. ✅ Tested di minimum 2 mobile browser (Chrome Android, Safari iOS)
3. ✅ Performance acceptable (no lag saat scan)
4. ✅ No console error yang critical
5. ✅ Code review passed
6. ✅ Tested dengan berbagai format barcode
7. ✅ Mobile UI tested di berbagai screen size

---

