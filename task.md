# Task List - Aplikasi Scan Barcode Resi

Checklist pengerjaan aplikasi scan barcode resi secara bertahap. Urutan task dirancang untuk dapat menampilkan progress secara incremental.

---

## TAHAP 1: Setup Project & Environment

- [ ] Inisialisasi project structure (create folder & file basic)
- [ ] Buat file `index.html` dengan template dasar
- [ ] Setup Tailwind CSS via CDN atau build tool
- [ ] Setup folder structure untuk assets (js, css, img)
- [ ] Buat file `app.js` untuk main application logic
- [ ] Setup `.gitignore` dan repository (optional)
- [ ] Verify semua file dapat diakses di browser lokal

---

## TAHAP 2: Setup Tailwind CSS & Styling

- [ ] Install/link Tailwind CSS ke dalam project
- [ ] Setup custom color scheme di config Tailwind
- [ ] Buat reset/base styling untuk HTML elements
- [ ] Setup responsive breakpoints untuk mobile-first
- [ ] Verify Tailwind classes working dengan inspect element

---

## TAHAP 3: Buat Layout Mobile Base Structure

- [ ] Buat HTML structure: Header, Main, Footer
- [ ] Implement fixed header dengan branding
- [ ] Implement main content area dengan padding/spacing
- [ ] Implement fixed footer dengan buttons
- [ ] Styling header dengan background primary color
- [ ] Styling footer dengan action buttons
- [ ] Test responsive layout di berbagai viewport

---

## TAHAP 4: Buat Scanner Frame Component

- [ ] Buat video element untuk camera stream
- [ ] Styling video frame dengan border dashed
- [ ] Tambahkan placeholder text "Arahkan barcode resi ke area scan"
- [ ] Setup canvas element untuk barcode detection (hidden)
- [ ] Styling frame agar tidak terlalu besar (max 50% viewport)
- [ ] Add camera permission handling
- [ ] Implement camera activation logic (request getUserMedia)
- [ ] Verify video stream tampil di frame
- [ ] Add error handling untuk camera error

---

## TAHAP 5: Buat Statistics Cards Component

- [ ] Buat card container untuk statistics
- [ ] Implement total count card (large prominent display)
- [ ] Implement breakdown cards (Shopee, JNE, J&T, Lainnya)
- [ ] Styling cards dengan background putih & shadow
- [ ] Setup data binding untuk statistics (dummy data dulu)
- [ ] Verify card layout responsive untuk mobile
- [ ] Add smooth transition animation saat number update

---

## TAHAP 6: Buat Scanned Items List Component

- [ ] Buat list container untuk resi terscan
- [ ] Implement list item template dengan info: resi, ekspedisi, waktu, status
- [ ] Styling list item dengan card style
- [ ] Setup scroll container jika list panjang
- [ ] Implement empty state message
- [ ] Add placeholder list items untuk testing layout
- [ ] Verify list responsive dan readable

---

## TAHAP 7: Buat State Management & Data Model

- [ ] Setup application state object (data structure)
- [ ] Implement function untuk add scan item
- [ ] Implement function untuk check duplicate resi
- [ ] Implement function untuk calculate statistics
- [ ] Implement function untuk update UI based on state
- [ ] Setup localStorage read/write functions
- [ ] Implement state persistence (load dari localStorage saat init)
- [ ] Test data model dengan console logging

---

## TAHAP 8: Implement Validasi Resi Duplikat

- [ ] Create function: `isBarcodeExists(resi)`
- [ ] Normalize resi sebelum comparison (uppercase, trim)
- [ ] Return TRUE jika resi sudah ada
- [ ] Return FALSE jika resi baru
- [ ] Test dengan berbagai format resi
- [ ] Test case-insensitive matching
- [ ] Add unit test sederhana untuk duplicate detection

---

## TAHAP 9: Implement Notifikasi (Toast Message)

- [ ] Buat toast notification component HTML
- [ ] Styling toast dengan background color (success/warning/error)
- [ ] Implement function: `showNotification(message, type, duration)`
- [ ] Setup auto-dismiss timer untuk notification
- [ ] Test success notification: "✓ Paket berhasil dihitung"
- [ ] Test warning notification: "⚠ Paket sudah pernah dihitung"
- [ ] Test error notification: "❌ Error scanning"
- [ ] Verify notification appearance & dismiss timing

---

## TAHAP 10: Implement Barcode Scanning Logic

- [ ] Setup barcode detection library (JSBarcode / BarcodeDetector API / ZXing)
- [ ] Implement function untuk capture frame dari video
- [ ] Implement function untuk detect & decode barcode
- [ ] Setup continuous scanning loop dari camera stream
- [ ] Implement debounce untuk prevent multiple detect per frame
- [ ] Test barcode detection dengan dummy barcode image
- [ ] Implement callback untuk successful scan

---

## TAHAP 11: Implement Reset Data Function

- [ ] Buat confirmation dialog sebelum reset
- [ ] Implement function: `resetAllData()`
- [ ] Clear localStorage data
- [ ] Reset UI state ke initial
- [ ] Show success notification setelah reset
- [ ] Test reset button di footer
- [ ] Verify camera tetap aktif setelah reset

---

## TAHAP 12: Implement Camera Status Indicator

- [ ] Update header dengan status indicator (✓ Siap / ⚠ Error)
- [ ] Implement dynamic status update
- [ ] Show "✓ Siap Scan" saat camera aktif
- [ ] Show "⚠ Kamera Error" saat ada problem
- [ ] Add retry button jika camera error
- [ ] Test dengan camera permission denied
- [ ] Test dengan camera hardware not available

---

## TAHAP 13: Implement Ekspedisi Detection

- [ ] Create function untuk detect ekspedisi dari resi format
- [ ] Map resi pattern ke ekspedisi (JNE, Shopee, J&T, dll)
- [ ] Implement fallback ke "Lainnya" jika tidak teridentifikasi
- [ ] Setup ekspedisi mapping rules
- [ ] Test detection dengan berbagai format resi
- [ ] Add option untuk manual ekspedisi override (future feature flag)

---

## TAHAP 14: Create Dummy Data untuk Testing

- [ ] Generate 10-15 dummy resi dari berbagai ekspedisi
- [ ] Setup function untuk load dummy data ke localStorage
- [ ] Add button "Load Dummy Data" di debug panel
- [ ] Test UI dengan banyak item (scroll, layout)
- [ ] Verify statistik calculation dengan dummy data
- [ ] Test list rendering performance

---

## TAHAP 15: Polish UI Mobile - Part 1 (Spacing & Typography)

- [ ] Review semua text sizing untuk readability di mobile
- [ ] Adjust padding/margin untuk konsistensi spacing
- [ ] Verify heading hierarchy dan font weights
- [ ] Test text wrapping pada narrow viewports
- [ ] Add subtle animations untuk transition
- [ ] Optimize touch target size (minimal 44x44px)

---

## TAHAP 16: Polish UI Mobile - Part 2 (Color & Visual)

- [ ] Review color scheme consistency dengan Tailwind
- [ ] Adjust contrast ratio untuk accessibility
- [ ] Add subtle shadow/border untuk depth perception
- [ ] Optimize image/icon loading dan rendering
- [ ] Test dark text on light background di berbagai lighting
- [ ] Verify color tidak ambiguous untuk colorblind

---

## TAHAP 17: Polish UI Mobile - Part 3 (Interactions)

- [ ] Add button hover/active states
- [ ] Implement smooth transitions untuk state changes
- [ ] Add focus states untuk keyboard navigation
- [ ] Optimize touch feedback (haptic-friendly)
- [ ] Test form input jika ada (keyboard appearance)
- [ ] Verify no layout shift saat element appear/disappear

---

## TAHAP 18: Integration & End-to-End Flow

- [ ] Connect all components menjadi flow utuh
- [ ] Test scan → detect → validate → add → update stats → notify
- [ ] Test duplicate scan flow
- [ ] Test reset flow
- [ ] Test camera error handling flow
- [ ] Verify data persist setelah reload page
- [ ] End-to-end manual testing

---

## TAHAP 19: Testing di Mobile Browser

- [ ] Test di Chrome Android (physical device atau emulator)
- [ ] Test di Safari iOS (physical device atau emulator)
- [ ] Test camera permission flow di berbagai OS
- [ ] Test portrait & landscape orientation
- [ ] Test dengan berbagai network speed
- [ ] Test battery impact (monitor device battery)
- [ ] Test dengan keyboard muncul (jika ada input)

---

## TAHAP 20: Performance Optimization & Cleanup

- [ ] Minify CSS & JavaScript
- [ ] Optimize image size & format (jika ada)
- [ ] Remove unused CSS classes
- [ ] Cleanup console.log & debug code
- [ ] Test lighthouse score untuk mobile
- [ ] Optimize barcode detection FPS
- [ ] Measure dan improve load time

---

## TAHAP 21: Documentation & Handoff

- [ ] Buat README.md dengan setup instruction
- [ ] Document code dengan comments di complex logic
- [ ] Create user guide sederhana (FAQ)
- [ ] Document known limitations
- [ ] Create CHANGELOG.md untuk versi awal
- [ ] Export project untuk deployment

---

## TAHAP 22: Optional - Advanced Features (Future)

- [ ] Add barcode history/analytics
- [ ] Implement local backup/export data
- [ ] Add manual resi entry (non-scan)
- [ ] Add item edit/delete individual
- [ ] Implement PWA (installable)
- [ ] Add offline sync capability
- [ ] Implement dark mode toggle

---

## Summary Progress Tracking

| Tahap | Judul | Status | Estimasi |
|-------|-------|--------|----------|
| 1 | Setup Project | ⏳ | 30 min |
| 2 | Setup Tailwind | ⏳ | 20 min |
| 3 | Layout Base | ⏳ | 45 min |
| 4 | Scanner Frame | ⏳ | 1 jam |
| 5 | Statistics Cards | ⏳ | 45 min |
| 6 | Items List | ⏳ | 45 min |
| 7 | State Management | ⏳ | 1 jam |
| 8 | Duplicate Validation | ⏳ | 30 min |
| 9 | Notifikasi | ⏳ | 45 min |
| 10 | Barcode Scanning | ⏳ | 1.5 jam |
| 11 | Reset Function | ⏳ | 30 min |
| 12 | Status Indicator | ⏳ | 30 min |
| 13 | Ekspedisi Detection | ⏳ | 45 min |
| 14 | Dummy Data | ⏳ | 30 min |
| 15 | Polish UI Part 1 | ⏳ | 1 jam |
| 16 | Polish UI Part 2 | ⏳ | 45 min |
| 17 | Polish UI Part 3 | ⏳ | 45 min |
| 18 | E2E Integration | ⏳ | 1 jam |
| 19 | Mobile Testing | ⏳ | 1.5 jam |
| 20 | Optimization | ⏳ | 1 jam |
| 21 | Documentation | ⏳ | 45 min |
| 22 | Future Features | ⏳ | TBD |

**Total Estimasi:** ~15-17 jam kerja (full focus, tanpa interruption)

---

## Notes

- Task list ini dapat di-adjust berdasarkan progress & feedback
- Jika ada blocker, skip ke task lain dan comeback later
- Testing dilakukan incremental, jangan tunggu semua selesai
- Prioritas: Functionality > Polish > Optimization
- Setiap tahap harus tested sebelum lanjut ke tahap berikutnya

---

