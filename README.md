# Aplikasi Pendataan Kondisi Siswa

Aplikasi web berbasis **Node.js**, **Express**, **EJS**, dan **MySQL2** untuk pendataan kondisi siswa serta pengelolaan dan tindak lanjut data oleh petugas.

## Fitur Utama

* **Role Siswa**
  * Mengisi dan memperbarui data kondisi diri (alamat, status tinggal, kondisi hunian, kondisi keluarga, kendala, dan pesan siswa) pada tabel `pengajuan`.
* **Role Petugas**
  * **Dashboard**: menampilkan rekapitulasi jumlah pengajuan berdasarkan status serta total data.
  * **Daftar Pengajuan**: melihat seluruh data pengajuan (tergabung dengan informasi `users`), dilengkapi pencarian nama siswa (`q`) dan filter status (`status`).
  * **Detail & Tindak Lanjut Pengajuan**: melihat detail data siswa berdasarkan `id` pengajuan, memperbarui status serta pesan untuk siswa dan catatan internal (`POST /petugas/detail/:id`), dan mencatat aktivitas ke `audit_log`.
  * **Audit Log**: memantau riwayat aktivitas pengguna/petugas beserta informasi pengguna terkait.
  * **Export CSV**: mengunduh rekap data pengajuan dalam format `.csv`.

## Teknologi yang Digunakan

* **Runtime & Framework**: Node.js, Express.js
* **Template Engine**: EJS (`.ejs`)
* **Database**: MySQL (`mysql2`)
* **Arsitektur**: Routes, Controllers, Middlewares, Config/Helpers, dan Views

## Struktur Folder Proyek

```text
pendataan/
├── app.js                     # Entry point aplikasi Express & pengaturan route/view engine
├── seed.js                    # Script seeding data awal (jika digunakan)
├── skema.sql                  # Skema struktur tabel database
├── config/
│   ├── db.js                  # Koneksi / pool database MySQL
│   └── csvHelper.js           # Helper konversi data ke format CSV
├── controller/
│   ├── authController.js      # Logika autentikasi (login/logout) & pencatatan audit_log
│   ├── siswaController.js     # Logika form & penyimpanan data kondisi siswa
│   └── petugasController.js   # Logika dashboard, daftar, detail, update tindak lanjut, audit log, & export CSV
├── middlewares/
│   └── authMiddleware.js      # Middleware cek autentikasi & hak akses role
├── routes/
│   ├── authRoutes.js          # Route autentikasi
│   ├── siswaRoutes.js         # Route khusus siswa
│   └── petugasRoutes.js       # Route khusus petugas (/petugas/*)
└── views/
    ├── login.ejs
    ├── siswa_dashboard.ejs
    ├── siswa_form.ejs
    ├── petugas_dashboard.ejs
    ├── petugas_daftar.ejs
    ├── petugas_detail.ejs
    └── petugas_audit.ejs
```

## Endpoint Utama Petugas

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/petugas/dashboard` | Menampilkan ringkasan statistik status pengajuan |
| `GET` | `/petugas/daftar` | Menampilkan daftar pengajuan dengan filter pencarian & status |
| `GET` | `/petugas/detail/:id` | Menampilkan halaman detail pengajuan tertentu |
| `POST` | `/petugas/detail/:id` | Menyimpan perubahan tindak lanjut (status, pesan siswa, catatan internal) & mencatat ke `audit_log` |
| `GET` | `/petugas/audit-log` | Menampilkan riwayat aktivitas sistem (`audit_log`) |
| `GET` | `/petugas/export-csv` | Mengunduh data pengajuan dalam format file `.csv` |

## Cara Menjalankan Proyek

1. **Install dependensi**
   ```bash
   npm install
   ```

2. **Siapkan database MySQL**
   * Buat database di MySQL dan jalankan file skema (`skema.sql`), serta `seed.js` bila diperlukan.
   * Sesuaikan konfigurasi koneksi database pada `config/db.js` (atau file `.env` jika digunakan).

3. **Jalankan server**
   ```bash
   node app.js
   ```
   *(Setiap ada perubahan pada file di folder `routes/`, `controller/`, atau `app.js`, hentikan proses dengan `Ctrl + C` lalu jalankan ulang `node app.js`.)*

4. **Akses di browser**
   * Buka alamat `http://localhost:3000` (atau port yang dikonfigurasi di `app.js`).