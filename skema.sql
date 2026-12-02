CREATE DATABASE IF NOT EXISTS db_pendataan_siswa;
USE db_pendataan_siswa;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('siswa', 'petugas') NOT NULL,
    kelas VARCHAR(20) NULL
);

CREATE TABLE pengajuan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    alamat VARCHAR(255) NOT NULL,
    status_tinggal ENUM('bersama_orang_tua', 'wali_keluarga', 'kos', 'lainnya', 'tidak_ingin_menjawab') NOT NULL,
    kondisi_hunian ENUM('layak', 'cukup', 'perlu_perbaikan', 'tidak_ingin_menjawab') NOT NULL,
    kondisi_keluarga ENUM('tinggal_dengan_orang_tua', 'salah_satu_orang_tua', 'wali_keluarga', 'lainnya', 'tidak_ingin_menjawab') NOT NULL,
    kendala TEXT NULL,
    foto VARCHAR(255) NULL,
    status ENUM('belum_ditinjau', 'perlu_komunikasi', 'dirujuk_bk', 'dalam_pendampingan', 'selesai') NOT NULL DEFAULT 'belum_ditinjau',
    pesan_siswa TEXT NULL,
    catatan_internal TEXT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_pengajuan_user (user_id),
    CONSTRAINT fk_pengajuan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    aksi ENUM('login', 'register', 'lihat', 'ubah', 'ekspor', 'hapus') NOT NULL,
    pengajuan_id INT NULL,
    waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);