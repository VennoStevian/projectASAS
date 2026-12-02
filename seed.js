const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function runSeed() {
    const hashSiswa = await bcrypt.hash('siswa123', 10);
    const hashPetugas = await bcrypt.hash('petugas123', 10);

    await pool.execute(
        `INSERT INTO users (nama, username, password, role, kelas) VALUES
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          nama = VALUES(nama),
          password = VALUES(password),
          role = VALUES(role),
          kelas = VALUES(kelas)`,
        [
            'Siswa01', 'siswa01', hashSiswa, 'siswa', 'XI RPL',
            'Siswa02', 'siswa02', hashSiswa, 'siswa', 'XI RPL',
            'Siswa03', 'siswa03', hashSiswa, 'siswa', 'XI RPL',
            'Siswa04', 'siswa04', hashSiswa, 'siswa', 'XI RPL',
            'Siswa05', 'siswa05', hashSiswa, 'siswa', 'XI RPL',
            'Petugas01', 'petugas01', hashPetugas, 'petugas', null
        ]
    );

    console.log('Seed selesai! Akun: siswa01..siswa05 (siswa123) & petugas01 (petugas123)');
    process.exit();
}

runSeed();