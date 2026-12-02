const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function tambahUser() {
    const [, , username, plainPassword, role, kelas] = process.argv;

    if (!username || !plainPassword || !role) {
        console.log('Cara pakai: node tambah_user.js <username> <password> <role> [kelas]');
        console.log('Contoh:     node tambah_user.js siswa06 siswa123 siswa "XI RPL"');
        process.exit(1);
    }

    const nama = username.charAt(0).toUpperCase() + username.slice(1);
    const hash = await bcrypt.hash(plainPassword, 10);

    await pool.execute(
        `INSERT INTO users (nama, username, password, role, kelas)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           nama = VALUES(nama),
           password = VALUES(password),
           role = VALUES(role),
           kelas = VALUES(kelas)`,
        [nama, username, hash, role, kelas || null]
    );

    console.log(`Akun "${username}" (${role}) berhasil ditambahkan/diperbarui.`);
    process.exit();
}

tambahUser();