# Rules & Guidelines - PackageCounter

Dokumen ini adalah aturan kerja pengembangan untuk aplikasi `PackageCounter` dalam kondisi project saat ini.

## 1. Arah Project

Prioritas pengembangan:

1. stabilitas alur scan
2. akurasi data per sesi
3. UI mobile yang ringkas dan jelas
4. dokumentasi yang selalu sinkron dengan implementasi

Hal yang tidak boleh mengorbankan prioritas di atas:

- refactor besar tanpa kebutuhan jelas
- penambahan fitur di luar alur operasional inti
- perubahan UI yang memperburuk kecepatan scan

## 2. Batasan Teknologi

Project ini tetap dijaga sederhana:

- `index.html` untuk struktur halaman
- `app.js` untuk logika aplikasi
- Tailwind CDN untuk styling
- custom CSS inline seperlunya
- `localStorage` untuk persistensi lokal

Jangan menambahkan tanpa alasan kuat:

- framework frontend
- backend/server
- database eksternal
- build pipeline kompleks

## 3. Prinsip Implementasi

Setiap perubahan harus menjaga hal berikut:

- kamera tetap bisa aktif dan recovery tetap aman
- scan valid tetap masuk ke sesi aktif
- duplikat dalam sesi aktif tetap tertolak
- bentrok antar sesi tetap terdeteksi
- statistik, export, copy, dan WhatsApp tetap konsisten

Jika ada perubahan yang mempengaruhi salah satu bagian di atas, verifikasi dampaknya sebelum dianggap selesai.

## 4. Aturan UI/UX

UI harus mengikuti arah desain saat ini:

- mobile-first
- minimalis
- fokus pada frame kamera
- aksi penting lebih diutamakan dari dekorasi
- status penting ditempatkan dekat konteksnya

Aturan khusus:

- jangan menambah elemen informasi baru di sekitar scanner kecuali benar-benar membantu operasional
- hindari dua tombol dengan fungsi yang sama
- aksi destruktif harus berada di konteks yang tepat, bukan tersebar
- jika menambah elemen baru, ukur pengaruhnya terhadap kepadatan layar mobile

## 5. Aturan Kode

Gunakan prinsip berikut:

- nama variabel dan fungsi harus deskriptif
- business rule penting harus mudah ditemukan
- constants diletakkan terpusat
- gunakan guard sebelum akses elemen DOM opsional
- hindari duplikasi logika
- tangani error kamera dan storage secara eksplisit

Struktur umum file `app.js` harus tetap rapi:

- config / text
- state
- dom reference
- utility
- render/update UI
- scan logic
- data/session actions
- event binding
- initialization

## 6. Aturan State dan Data

State adalah sumber kebenaran utama. Jangan membuat state tersebar di banyak tempat.

Data yang harus tetap konsisten:

- `scans`
- `sessions`
- `currentSessionId`
- `viewMode`
- status scan dan kamera yang mempengaruhi UI

Setelah perubahan data penting:

- simpan ke `localStorage` bila relevan
- render ulang area yang terdampak
- pastikan statistik dan label sesi ikut sinkron

## 7. Aturan Kamera dan Scanner

Perubahan pada scanner wajib memperhatikan:

- fallback native detector dan ZXing
- cooldown scan
- pending confirmation
- pause/resume
- recovery saat track berhenti
- kondisi `document.hidden`

Jangan membuat perubahan yang:

- memicu double count
- memperberat loop scan tanpa kebutuhan jelas
- memutus recovery kamera yang sudah ada

## 8. Aturan Dokumentasi

Setiap selesai coding, dokumentasi wajib diperiksa dan diperbarui bila ada perubahan perilaku, scope, UI, atau status pekerjaan.

Dokumen yang wajib di-update setelah coding:

- `desain.md`
- `requirement.md`
- `task.md`

Aturan detail:

- `desain.md` diperbarui jika ada perubahan tampilan, struktur halaman, interaksi, atau keputusan UX
- `requirement.md` diperbarui jika ada perubahan fitur, scope, acceptance criteria, atau batasan sistem
- `task.md` diperbarui untuk mencerminkan progres aktual, pekerjaan selesai, dan backlog relevan

Perubahan coding tidak boleh dianggap selesai jika dokumentasi yang relevan masih tertinggal.

## 9. Aturan Review Sebelum Selesai

Sebelum menutup pekerjaan, cek minimal:

- tidak ada error JavaScript baru yang jelas
- alur scan utama masih utuh
- sesi aktif dan mode semua sesi tetap benar
- tombol aksi yang terkait masih bekerja
- dokumentasi sudah disinkronkan

## 10. Scope Saat Ini

Fitur inti yang dianggap bagian dari aplikasi sekarang:

- scan barcode berbasis kamera
- validasi barcode dan anti-duplikasi
- manajemen multi-sesi
- mode semua sesi
- statistik per ekspedisi
- pencarian riwayat
- export TXT/CSV
- copy ringkasan dan daftar resi
- kirim WhatsApp
- debug panel
- banner status/recovery kamera

Di luar scope inti saat ini:

- backend
- sync cloud
- login user
- input resi manual
- hapus item per resi
- PWA penuh

## 11. Definition of Done

Sebuah perubahan dianggap selesai jika:

- implementasi berfungsi sesuai tujuan
- tidak merusak alur scan dan sesi
- UI mobile tetap rapi
- dokumentasi relevan sudah diperbarui
- backlog atau status di `task.md` sudah mencerminkan kondisi terbaru

## 12. Metadata

- versi aturan: 2.0
- terakhir diperbarui: 2026-05-23
