
BUILD README - Membuat APK dari Cordova wrapper (Windows / macOS / Linux)

Persyaratan (harus diinstall di komputer Anda):
- Node.js (14+)
- npm (biasanya terpasang bersama Node)
- Java JDK 11+ (set JAVA_HOME)
- Android SDK + Android Studio (set ANDROID_HOME dan PATH ke tools)
- Cordova CLI: npm install -g cordova
- (Opsional) JDK + Android SDK: ikuti panduan resmi Android Studio

Langkah singkat:
1. Ekstrak folder `cordova_project` ke direktori kerja Anda.
2. Buka terminal / cmd di folder `cordova_project`.
3. Jalankan: `npm install` (opsional, hanya untuk scripts)
4. Buat project cordova (jika Anda ingin menggunakan folder ini sebagai template, bisa langsung pakai):
   - Jika Anda belum menginisialisasi cordova di folder ini, jalankan:
     cordova create . id.rt.app "Database RT - Iuran" --copy
     (Langkah ini kadang membuat struktur berbeda; paket ini sudah berisi config.xml & www)
5. Tambah platform Android:
   cordova platform add android
6. Build APK:
   cordova build android --release
   atau untuk debug:
   cordova build android --debug
7. Hasil APK (debug) akan ada di:
   platforms/android/app/build/outputs/apk/debug/app-debug.apk
   untuk release: platforms/android/app/build/outputs/apk/release/app-release.apk
8. Jika ada masalah terkait SDK/Gradle: buka project `platforms/android` dengan Android Studio dan jalankan Build -> Build Bundle(s) / APK(s).

Catatan penting:
- Aplikasi ini menggunakan fitur penyimpanan lokal (IndexedDB). APK ini akan tetap menyimpan data di perangkat pengguna (setara PWA offline).
- Untuk merelease di Google Play Store, Anda perlu menandatangani APK (signing key). Ikuti panduan Cordova / Android Studio untuk signing.
- Jika Anda mau, saya bisa bantu menyiapkan langkah-langkah signing, atau membuat GitHub Action untuk build otomatis (tapi Anda harus menjalankannya sendiri).

Alternatif mudah (tanpa install Android SDK):
- Gunakan layanan pembungkus PWA online seperti https://pwabuilder.com/ atau https://www.pwabuilder.com/package, upload / tunjuk ke index.html yang dihosting (atau upload ZIP) dan ikuti wizard untuk membangun APK/Bundle.
- Beberapa layanan menyediakan build cloud untuk Anda, namun mungkin berbayar untuk paket signed.

Jika Anda mau, saya bisa:
A) Siapkan step-by-step yang lebih detail untuk Windows atau macOS secara spesifik.  
B) Siapkan file Gradle signing template untuk release signing.  
C) Jelaskan cara upload ke Play Store.

Ketik A / B / C atau minta langkah yang Anda perlukan — saya bantu langsung.
