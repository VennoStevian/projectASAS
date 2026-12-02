const bcrypt = require('bcryptjs');
const pool = require('../config/db');

function renderLoginView(res, overrides = {}) {
    return res.render('login', {
        error: null,
        regError: null,
        regSuccess: null,
        activeTab: 'login',
        ...overrides
    });
}

async function catatAuditLog(userId, aksi, pengajuanId = null) {
    try {
        await pool.execute(
            'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
            [userId, aksi, pengajuanId]
        );
    } catch (err) {
        console.error(`Gagal mencatat audit_log (${aksi}):`, err.message);
    }
}

exports.formLogin = (req, res) => {
    return renderLoginView(res);
};

exports.prosesLogin = async (req, res) => {
    try {
        const username = (req.body.username || '').trim();
        const password = req.body.password || '';

        if (!username || !password) {
            await catatAuditLog(null, 'login_gagal', null);
            return renderLoginView(res, { error: 'Username atau password salah!' });
        }

        const [rows] = await pool.execute(
            'SELECT id, nama, username, password, role, kelas FROM users WHERE username = ? LIMIT 1',
            [username]
        );

        if (rows.length === 0) {
            await catatAuditLog(null, 'login_gagal', null);
            return renderLoginView(res, { error: 'Username atau password salah!' });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            await catatAuditLog(user.id, 'login_gagal', null);
            return renderLoginView(res, { error: 'Username atau password salah!' });
        }

        req.session.user = {
            id: user.id,
            nama: user.nama,
            role: user.role,
            kelas: user.kelas
        };

        await catatAuditLog(user.id, 'login', null);

        if (user.role === 'petugas') {
            return res.redirect('/petugas/dashboard');
        }
        return res.redirect('/siswa/dashboard');
    } catch (err) {
        console.error('Error prosesLogin:', err);
        return renderLoginView(res, { error: 'Terjadi kesalahan saat login.' });
    }
};

exports.prosesRegister = async (req, res) => {
    try {
        const nama = (req.body.nama || '').trim();
        const username = (req.body.username || '').trim().toLowerCase();
        const kelas = (req.body.kelas || '').trim();
        const password = req.body.password || '';
        const confirmPassword = req.body.confirm_password || '';

        if (!nama || !username || !password) {
            return renderLoginView(res, {
                regError: 'Nama, username, dan password wajib diisi!',
                activeTab: 'register'
            });
        }

        if (password.length < 6) {
            return renderLoginView(res, {
                regError: 'Password minimal 6 karakter!',
                activeTab: 'register'
            });
        }

        if (password !== confirmPassword) {
            return renderLoginView(res, {
                regError: 'Konfirmasi password tidak cocok!',
                activeTab: 'register'
            });
        }

        const [existing] = await pool.execute(
            'SELECT id FROM users WHERE username = ? LIMIT 1',
            [username]
        );

        if (existing.length > 0) {
            return renderLoginView(res, {
                regError: 'Username sudah terdaftar, gunakan username lain!',
                activeTab: 'register'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const role = 'siswa';
        const finalKelas = kelas || null;

        const [result] = await pool.execute(
            `INSERT INTO users (nama, username, password, role, kelas)
             VALUES (?, ?, ?, ?, ?)`,
            [nama, username, hashedPassword, role, finalKelas]
        );

        const newUserId = result.insertId;

        req.session.user = {
            id: newUserId,
            nama: nama,
            role: role,
            kelas: finalKelas
        };

        await catatAuditLog(newUserId, 'daftar', null);

        if (role === 'petugas') {
            return res.redirect('/petugas/dashboard');
        }
        return res.redirect('/siswa/dashboard');
    } catch (err) {
        console.error('Error prosesRegister:', err);
        return renderLoginView(res, {
            regError: 'Terjadi kesalahan saat mendaftarkan akun.',
            activeTab: 'register'
        });
    }
};

exports.logout = async (req, res) => {
    const userId = req.session && req.session.user ? req.session.user.id : null;

    if (userId) {
        await catatAuditLog(userId, 'logout', null);
    }

    req.session.destroy((err) => {
        if (err) {
            console.error('Gagal menghapus session saat logout:', err.message);
        }
        res.clearCookie('connect.sid');
        return res.redirect('/login');
    });
};