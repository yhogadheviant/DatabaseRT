README - Aplikasi Database Warga & Iuran RT (PWA)
---------------------------------------------------
Isi:
- index.html
- app.js
- styles.css
- manifest.json
- sw.js

Cara pakai (siap pakai, offline):
1. Ekstrak semua file ke satu folder.
2. Buka file index.html di browser Chrome/Edge/Firefox pada perangkat Anda.
3. Pertama kali, buat password admin lewat tombol Login -> bila belum ada akan diminta membuat.
4. Atur nominal iuran di Pengaturan lalu Simpan.
5. Tambah data warga, gunakan month picker untuk memilih bulan, dan catat iuran tiap warga.
6. Untuk memasang di Android: buka index.html, lalu pilih 'Add to Home screen' di browser (Chrome) — ini membuat app-like PWA yang bisa dipakai offline.
7. Export CSV tersedia di menu Laporan.

Catatan teknis:
- Data disimpan di browser menggunakan IndexedDB (tersimpan di perangkat).
- Jika ingin versi terinstall (APK), bisa bungkus PWA ini menggunakan tools seperti PWA2APK atau wrapper WebView (butuh build tools).
- Jika Anda mau, saya bisa bantu bungkus jadi APK — saya akan jelaskan langkah build-nya.


Additional features added:
- Laporan 'Tunggakan per KK' pada menu Laporan: menampilkan jumlah anggota dan siapa saja yang belum membayar per No KK untuk bulan yang dipilih.
- Notifikasi lokal: tombol 'Kirim Notifikasi' akan meminta izin notifikasi lalu mengirimkan notifikasi ke perangkat ini untuk setiap warga yang belum membayar pada bulan terpilih. Notifikasi ini dikirim oleh browser dan hanya muncul di perangkat yang memberi izin.
