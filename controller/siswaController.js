const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

exports.dashboard = async (req, res) => {
    const userId = req.session.user.id;
    const [rows] = await pool.execute(
        'SELECT id, status, pesan_siswa, updated_at FROM pengajuan WHERE user_id = ?',
        [userId]
    );
    if (rows.length > 0) {
        await pool.execute(
            'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
            [userId, 'lihat', rows[0].id]
        );
    }
    res.render('siswa_dashboard', { user: req.session.user, pengajuan: rows[0] || null });
};

exports.formKondisi = async (req, res) => {
    const userId = req.session.user.id;
    const [rows] = await pool.execute(
        'SELECT id, alamat, status_tinggal, kondisi_hunian, kondisi_keluarga, kendala, foto FROM pengajuan WHERE user_id = ?',
        [userId]
    );
    res.render('siswa_form', { user: req.session.user, pengajuan: rows[0] || {}, error: null });
};

exports.simpanKondisi = async (req, res) => {
    const userId = req.session.user.id;
    const { alamat, status_tinggal, kondisi_hunian, kondisi_keluarga, kendala } = req.body;

    if (!alamat || !alamat.trim() || !status_tinggal || !kondisi_hunian || !kondisi_keluarga) {
        return res.render('siswa_form', {
            user: req.session.user,
            pengajuan: req.body,
            error: 'Mohon lengkapi semua kolom bertanda bintang (*).'
        });
    }

    const [existing] = await pool.execute('SELECT id, foto FROM pengajuan WHERE user_id = ?', [userId]);
    const fotoBaru = req.file ? req.file.filename : (existing[0]?.foto || null);

    if (existing.length > 0) {
        await pool.execute(
            `UPDATE pengajuan
             SET alamat=?, status_tinggal=?, kondisi_hunian=?, kondisi_keluarga=?, kendala=?, foto=?
             WHERE user_id=?`,
            [alamat.trim(), status_tinggal, kondisi_hunian, kondisi_keluarga, kendala || null, fotoBaru, userId]
        );
        await pool.execute(
            'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
            [userId, 'ubah', existing[0].id]
        );
    } else {
        const [ins] = await pool.execute(
            `INSERT INTO pengajuan
             (user_id, alamat, status_tinggal, kondisi_hunian, kondisi_keluarga, kendala, foto)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, alamat.trim(), status_tinggal, kondisi_hunian, kondisi_keluarga, kendala || null, fotoBaru]
        );
        await pool.execute(
            'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
            [userId, 'ubah', ins.insertId]
        );
    }

    res.redirect('/siswa/dashboard');
};

exports.lihatFotoSendiri = async (req, res) => {
    const [rows] = await pool.execute('SELECT foto FROM pengajuan WHERE user_id = ?', [req.session.user.id]);
    if (!rows[0]?.foto) return res.status(404).send('Tidak ada foto');
    const filePath = path.join(__dirname, '..', 'uploads', rows[0].foto);
    if (!fs.existsSync(filePath)) return res.status(404).send('File hilang');
    res.sendFile(filePath);
};