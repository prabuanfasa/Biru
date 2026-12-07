# Undangan Digital Firda & Prabu (versi biru-krem-merah)

Pernikahan: Sabtu, 23 Januari 2027.

Panduan ini ditulis dari nol. Urutannya: cek di komputer, siapkan foto dan lagu, siapkan Google Sheets, unggah ke GitHub, tes, lalu bagikan. Tidak perlu bisa coding. Kamu cukup mengedit satu baris di `script.js` dan satu baris di `index.html`.

## Yang kamu butuhkan

- Akun Google (untuk Google Sheets)
- Akun GitHub gratis (daftar di https://github.com/signup)
- Komputer dengan browser. Semua langkah di bawah paling mudah dari laptop/PC.
- Foto dan lagu (opsional, bisa menyusul)

## Isi folder

- `index.html`, `style.css`, `script.js`: halaman undangan
- `apps-script.gs`: kode untuk menyimpan RSVP dan ucapan ke Google Sheets
- `assets/`: folder yang kamu buat sendiri (semua isinya opsional):

| Nama file (harus persis, huruf kecil semua) | Fungsi |
|---|---|
| `cover.jpg` | foto latar halaman cover (tegak) dan gambar pratinjau saat link dibagikan di WhatsApp (idealnya 1200 x 630 px untuk pratinjau) |
| `desk.jpg` | foto latar panel kiri di layar laptop/PC |
| `hero.jpg` | latar bagian "The Wedding of" setelah cover (cadangan kalau tidak ada video) |
| `hero.mp4` | video latar bagian "The Wedding of" (opsional, tanpa suara, 3-8 detik, di bawah 2 MB) |
| `bg-ayat.jpg` | latar bagian ayat (Ar-Rum:21) |
| `verse.jpg` | foto berdua di bawah ayat (tegak, sekitar 4:5) |
| `bride.jpg` | foto Firda (tegak, sekitar 4:5) |
| `groom.jpg` | foto Prabu (tegak, sekitar 4:5) |
| `date.jpg` | latar bagian Save The Date |
| `closing.jpg` | foto di kartu penutup |
| `bg-closing.jpg` | latar bagian penutup |
| `music.mp3` | lagu latar |
| `qr-firda.png` | QR rekening Firda (muncul otomatis kalau file ada) |
| `qr-prabu.png` | QR rekening Prabu (muncul otomatis kalau file ada) |
| `qr-bri.png` | QR rekening BRI Firda (muncul otomatis kalau file ada) |

Di layar laptop/PC, undangan tampil terbelah: panel foto di kiri dan kolom undangan selebar HP di kanan. Di HP hanya kolom undangan yang tampil.

Format foto: nama file foto (`cover`, `verse`, `bride`, `groom`, `closing`) boleh berekstensi `.jpg`, `.gif`, `.webp`, atau `.png`. Undangan mencari otomatis, jadi tidak perlu mengedit kode. Video pendek untuk foto: `bride.mp4`, `groom.mp4`, `verse.mp4`, `closing.mp4` (opsional). Latar `desk.jpg`, `bg-ayat.jpg`, `date.jpg`, `bg-closing.jpg` harus berformat `.jpg`.

Musik: letakkan `music.m4a` atau `music.mp3`.

Kalau foto belum ada, halaman menampilkan kotak hijau dengan huruf sebagai pengganti. Kalau `music.mp3` tidak ada, tombol musik disembunyikan. Jadi undangan tetap jalan walau folder `assets` kosong.

Tips ukuran: kecilkan foto dulu supaya undangan cepat dibuka di HP. Lebar sekitar 1000 px dan ukuran di bawah 300 KB per foto sudah cukup (bisa pakai https://squoosh.app). File musik sebaiknya di bawah 5 MB.

## Langkah 0: Cek tampilan di komputer

1. Taruh `index.html`, `style.css`, dan `script.js` di satu folder, misalnya `undangan`. Kalau sudah punya foto, buat folder `assets` di dalamnya dan isi sesuai tabel di atas.
2. Klik dua kali `index.html`. Undangan terbuka di browser.
3. Tes nama tamu: tambahkan `?to=Budi` di akhir alamat di browser, misalnya `file:///.../index.html?to=Budi`, lalu tekan Enter. Nama "Budi" harus muncul di cover. Foto yang belum ada diganti kotak hijau berinisial.
4. Klik **Buka Undangan** dan scroll sampai bawah. Kalau semua bagian tampil, lanjut.

Catatan: lagu dan font kadang baru tampil sempurna setelah online. Itu normal.

## Langkah 1: Siapkan Google Sheets (RSVP dan ucapan)

1. Buka https://sheets.google.com, klik **Blank spreadsheet** (lembar kosong).
2. Ganti nama file di kiri atas menjadi `Ucapan Undangan`.
3. Klik menu **Extensions > Apps Script**. Tab baru terbuka.
4. Di editor, hapus semua kode bawaan (`function myFunction() {}`).
5. Buka file `apps-script.gs`, salin seluruh isinya, lalu tempel ke editor.
6. Klik ikon disket (**Save project**). Kalau diminta nama proyek, isi `Undangan`.
7. Klik tombol biru **Deploy** di kanan atas, lalu **New deployment**.
8. Klik ikon roda gigi di sebelah "Select type", pilih **Web app**.
9. Isi:
   - Description: `v1`
   - Execute as: **Me**
   - Who has access: **Anyone**
10. Klik **Deploy**.
11. Google meminta izin. Klik **Authorize access**, pilih akun Google-mu. Akan muncul peringatan **"Google hasn't verified this app"**. Ini normal karena skrip ini buatanmu sendiri. Klik **Advanced**, lalu **Go to Undangan (unsafe)**, lalu **Allow**.
12. Salin **Web app URL**. Bentuknya `https://script.google.com/macros/s/AKfycb.../exec`. Simpan di catatan.
13. Tes: tempel URL itu di tab browser baru. Kalau muncul `[]`, berarti berhasil. (`[]` artinya belum ada ucapan.)

Tab bernama "Ucapan" dengan kolom Waktu, Nama, Kehadiran, dan Ucapan dibuat otomatis saat ucapan pertama masuk.

## Langkah 2: Sambungkan halaman ke Google Sheets

1. Buka `script.js` dengan Notepad (atau editor teks apa pun).
2. Cari bagian ini di dekat bagian atas:

```js
sheetsUrl: '',
```

3. Tempel URL dari Langkah 1 di antara tanda kutip:

```js
sheetsUrl: 'https://script.google.com/macros/s/AKfycb.../exec',
```

4. Simpan file. Jangan hapus tanda kutip atau koma di ujungnya.

Selama `sheetsUrl` masih kosong, form hanya berjalan sebagai uji coba di browser masing-masing dan ucapan tidak tersimpan ke Sheets.

## Langkah 3: Unggah ke GitHub Pages

1. Login ke https://github.com. Klik tanda **+** di kanan atas, lalu **New repository**.
2. Isi:
   - Repository name: `undangan` (boleh nama lain, tanpa spasi)
   - Pilih **Public** (GitHub Pages gratis butuh repository publik)
   - Centang **Add a README file** supaya repository tidak kosong
3. Klik **Create repository**.
4. Di halaman repository, klik **Add file > Upload files**.
5. Seret (drag) isi folder `undangan` dari komputermu ke kotak unggah: `index.html`, `style.css`, `script.js`, dan folder `assets` (folder bisa ikut diseret). Seret **isinya**, bukan folder induknya.
6. Tunggu semua file selesai terunggah, lalu klik **Commit changes** di bagian bawah.
7. Buka **Settings > Pages** (menu di sisi kiri). Di "Build and deployment", pada **Source** pilih **Deploy from a branch**. Pada **Branch** pilih `main` dan folder `/ (root)`, lalu **Save**.
8. Tunggu 1 sampai 3 menit, lalu muat ulang halaman Pages. Link undanganmu muncul di bagian atas:

```
https://USERNAME.github.io/undangan/
```

(`USERNAME` adalah nama akun GitHub-mu.)

## Langkah 4: Perbaiki gambar pratinjau WhatsApp

Saat link dibagikan di WhatsApp, gambar pratinjau butuh alamat lengkap. Setelah kamu tahu link-nya:

1. Di repository, klik file `index.html`, lalu ikon pensil (**Edit this file**).
2. Cari baris:

```html
<meta property="og:image" content="assets/cover.jpg">
```

3. Ganti menjadi alamat lengkap:

```html
<meta property="og:image" content="https://USERNAME.github.io/undangan/assets/cover.jpg">
```

4. Klik **Commit changes**. Ukuran `cover.jpg` sebaiknya sekitar 1200 x 630 px dan di bawah 300 KB.

WhatsApp menyimpan pratinjau lama untuk link yang pernah dibagikan. Kalau gambar belum berubah, tambahkan parameter lain di link, misalnya `?to=Budi&v=2`.

## Langkah 5: Tes sebelum disebar

Buka `https://USERNAME.github.io/undangan/?to=Tes` dari HP dan laptop, lalu cek:

- Cover menampilkan nama "Tes", dan tombol **Buka Undangan** membuka halaman.
- Hitung mundur berjalan.
- Tombol **Lihat Lokasi** membuka Google Maps yang benar (akad dan resepsi).
- Klik **Klik disini** di Amplop Digital, lalu tombol **Copy** menyalin nomor rekening.
- Kirim satu ucapan lewat form. Setelah beberapa detik, buka Google Sheet-mu: harus ada satu baris baru di tab "Ucapan". Hapus baris tes itu sebelum menyebar link.
- Kalau ada musik, tombol bulat di pojok kanan bawah memutar dan menjeda lagu.

## Langkah 6: Bagikan link per tamu

Tambahkan `?to=Nama` di akhir link. Spasi diganti `%20` atau `+`.

```
https://USERNAME.github.io/undangan/?to=Budi%20Santoso
https://USERNAME.github.io/undangan/?to=Keluarga+Besar+Ahmad
```

Nama itu tampil di cover dan terisi otomatis di form ucapan. Satu link dasar yang sama dipakai untuk semua tamu, hanya bagian setelah `?to=` yang berbeda.

## Mengubah isi setelah online

- **Lewat GitHub**: klik file yang mau diubah, klik ikon pensil, edit, lalu **Commit changes**. Untuk mengganti foto, **Add file > Upload files** dengan nama file yang sama dan commit. Perubahan tampil sekitar 1 sampai 2 menit kemudian. Kalau belum berubah, muat ulang paksa dengan Ctrl+F5 (di HP, tutup lalu buka lagi tab-nya).
- **Mengubah kode Apps Script**: simpan perubahan, lalu **Deploy > Manage deployments**, klik ikon pensil, pilih **Version: New version**, dan **Deploy**. URL-nya tetap sama.

Bagian yang paling sering diubah:

- Nama, orang tua, jam, dan lokasi: di `index.html` (cari nama atau jamnya).
- Tanggal hitung mundur: `CONFIG.eventDate` di `script.js`.
- Warna: variabel di bagian atas `style.css` (`--green` dan kawan-kawan sebenarnya berisi warna biru di versi ini, namanya dipertahankan).
- Alamat kirim hadiah: di `index.html` ada blok "Kirim Hadiah" yang disembunyikan. Isi datanya lalu hapus kata `hidden` di baris itu.
- Warna: variabel `--gold`, `--green`, `--cream` di bagian atas `style.css`.

## Kalau ada masalah

| Masalah | Penyebab dan solusi |
|---|---|
| Link menampilkan "404" | Pages belum aktif atau belum selesai. Cek Langkah 3 nomor 7 dan tunggu beberapa menit. Pastikan `index.html` ada di paling atas repository, bukan di dalam folder lain. |
| Halaman tampil polos tanpa warna | `style.css` atau `script.js` tidak ikut terunggah atau salah nama. Cek namanya persis dan ada di folder yang sama dengan `index.html`. |
| Foto tidak muncul | Nama file harus persis sama (huruf kecil, ekstensi `.jpg`/`.png`) dan ada di folder `assets`. GitHub membedakan huruf besar dan kecil, jadi `Bride.JPG` tidak sama dengan `bride.jpg`. |
| Musik tidak berbunyi | Lagu baru diputar setelah tamu menekan **Buka Undangan** (aturan browser). Pastikan `assets/music.mp3` ada. Tombol musik tidak muncul kalau file tidak ditemukan. |
| Ucapan tidak masuk ke Sheet | Cek `sheetsUrl` di `script.js` (harus berakhiran `/exec`), cek pengaturan **Who has access: Anyone**, dan cek bahwa Deploy dilakukan sebagai **Web app**. Setelah mengubah kode Apps Script, buat New version. |
| Daftar ucapan kosong padahal Sheet berisi | Buka URL `/exec` di browser. Kalau tidak menampilkan data berformat `[...]`, deployment belum benar. |
| Nama tamu tidak muncul | Pastikan link memakai `?to=Nama` (tanda tanya, bukan garis miring). |

## Catatan keamanan

- Repository publik berarti semua orang yang punya link repository bisa melihat kode dan nomor rekening di dalamnya. Nomor rekening memang sengaja ditampilkan di undangan, jadi ini wajar. Jangan taruh data pribadi lain di repository.
- Undangan ini diberi `noindex` agar tidak muncul di Google, tapi siapa pun yang punya link tetap bisa membukanya.
- URL Apps Script terlihat di `script.js`. Kalau ada yang iseng mengirim ucapan spam, kamu bisa menghapus barisnya langsung di Google Sheet.
