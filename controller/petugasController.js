const db = require('../config/db');
const { toCsv } = require('../config/csvHelper');

exports.dashboard = async (req, res) => {
  const counts = {
    belum_ditinjau: 0,
    ditinjau: 0,
    disetujui: 0,
    ditolak: 0,
    total: 0
  };

  try {
    const [rows] = await db.query(`
      SELECT status, COUNT(*) AS jumlah
      FROM pengajuan
      GROUP BY status
    `);

    for (const row of rows) {
      const jumlah = Number(row.jumlah) || 0;
      counts.total += jumlah;

      if (row.status === 'belum_ditinjau' || row.status === 'pending') {
        counts.belum_ditinjau += jumlah;
      } else if (row.status === 'ditinjau' || row.status === 'diproses') {
        counts.ditinjau += jumlah;
      } else if (row.status === 'disetujui' || row.status === 'diterima') {
        counts.disetujui += jumlah;
      } else if (row.status === 'ditolak') {
        counts.ditolak += jumlah;
      }
    }
  } catch (err) {
    console.error('Gagal mengambil rekap dashboard petugas:', err);
  }

  return res.render('petugas_dashboard', {
    user: req.session ? req.session.user : null,
    counts
  });
};

exports.daftar = async (req, res) => {
  const q = (req.query.q || '').trim();
  const status = (req.query.status || '').trim();
  let rows = [];

  try {
    let sql = `
      SELECT p.*, u.nama, u.kelas
      FROM pengajuan p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      sql += ` AND u.nama LIKE ?`;
      params.push(`%${q}%`);
    }

    if (status) {
      sql += ` AND p.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY p.id DESC`;

    const [result] = await db.query(sql, params);
    rows = result;
  } catch (err) {
    console.error('Gagal query daftar pengajuan:', err.message);
  }

  return res.render('petugas_daftar', {
    user: req.session ? req.session.user : null,
    q,
    status,
    saved: Boolean(req.query.saved),
    deleted: Boolean(req.query.deleted),
    daftar: rows,
    data: rows,
    pengajuan: rows,
    rows
  });
};

exports.detail = async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).send('ID pengajuan tidak valid.');
  }

  try {
    const [rows] = await db.query(
      `
      SELECT p.*, u.nama, u.kelas, u.username
      FROM pengajuan p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).send('Data pengajuan tidak ditemukan.');
    }

    const detailData = rows[0];

    return res.render('petugas_detail', {
      user: req.session ? req.session.user : null,
      saved: Boolean(req.query.saved),
      item: detailData,
      row: detailData,
      data: detailData,
      pengajuan: detailData
    });
  } catch (err) {
    console.error('Gagal memuat detail pengajuan:', err);
    return res.status(500).send('Terjadi kesalahan saat memuat detail pengajuan.');
  }
};

exports.updateDetail = async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).send('ID pengajuan tidak valid.');
  }

  const status = (req.body.status || '').trim();
  const pesanSiswa = (req.body.pesan_siswa ?? req.body.pesan_petugas ?? '').trim();
  const catatanInternal = (req.body.catatan_internal ?? '').trim();

  try {
    const [result] = await db.query(
      `
      UPDATE pengajuan
      SET status = ?, pesan_siswa = ?, catatan_internal = ?
      WHERE id = ?
      `,
      [status, pesanSiswa || null, catatanInternal || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).send('Data pengajuan tidak ditemukan.');
    }

    const userId = req.session?.user?.id;
    if (userId) {
      try {
        await db.query(
          'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
          [userId, `update_status:${status}`, id]
        );
      } catch (logErr) {
        console.error('Gagal mencatat audit_log:', logErr.message);
      }
    }

    return res.redirect('/petugas/daftar?saved=1');
  } catch (err) {
    console.error('Gagal menyimpan tindak lanjut pengajuan:', err);
    return res.status(500).send('Terjadi kesalahan saat menyimpan perubahan.');
  }
};

exports.hapus = async (req, res) => {
  const id = Number(req.params.id);
  if (!id) {
    return res.status(400).send('ID pengajuan tidak valid.');
  }

  try {
    const [existing] = await db.query(
      `
      SELECT p.id, p.user_id, u.nama AS nama_siswa
      FROM pengajuan p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!existing.length) {
      return res.status(404).send('Data pengajuan tidak ditemukan.');
    }

    const target = existing[0];
    const [result] = await db.query('DELETE FROM pengajuan WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).send('Data pengajuan gagal dihapus.');
    }

    const userId = req.session?.user?.id;
    if (userId) {
      try {
        const keterangan = target.nama_siswa
          ? `hapus_pengajuan:${id} (${target.nama_siswa})`
          : `hapus_pengajuan:${id}`;
        await db.query(
          'INSERT INTO audit_log (user_id, aksi, pengajuan_id) VALUES (?, ?, ?)',
          [userId, keterangan, id]
        );
      } catch (logErr) {
        console.error('Gagal mencatat audit_log hapus pengajuan:', logErr.message);
      }
    }

    return res.redirect('/petugas/daftar?deleted=1');
  } catch (err) {
    console.error('Gagal menghapus pengajuan:', err);
    return res.status(500).send('Terjadi kesalahan saat menghapus data pengajuan.');
  }
};

exports.auditLog = async (req, res) => {
  let logs = [];
  try {
    const [result] = await db.query(`
      SELECT a.*, u.nama, u.role
      FROM audit_log a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.id DESC
    `);
    logs = result;
  } catch (err) {
    console.error('Gagal query audit_log:', err.message);
  }

  return res.render('petugas_audit', {
    user: req.session ? req.session.user : null,
    logs
  });
};

exports.exportCsv = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id,
        u.nama AS nama_siswa,
        u.kelas,
        p.status,
        p.alamat,
        p.status_tinggal,
        p.kondisi_hunian,
        p.kondisi_keluarga,
        p.kendala,
        p.pesan_siswa,
        p.updated_at
      FROM pengajuan p
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.id DESC
    `);

    const headers = [
      { key: 'id', label: 'ID' },
      { key: 'nama_siswa', label: 'Nama Siswa' },
      { key: 'kelas', label: 'Kelas' },
      { key: 'status', label: 'Status' },
      { key: 'alamat', label: 'Alamat' },
      { key: 'status_tinggal', label: 'Status Tinggal' },
      { key: 'kondisi_hunian', label: 'Kondisi Hunian' },
      { key: 'kondisi_keluarga', label: 'Kondisi Keluarga' },
      { key: 'kendala', label: 'Kendala' },
      { key: 'pesan_siswa', label: 'Pesan Siswa' },
      { key: 'updated_at', label: 'Diperbarui' }
    ];

    const csvContent = toCsv(headers, rows);
    const filename = `data-pengajuan-${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error('Gagal export CSV:', err);
    return res.status(500).send('Terjadi kesalahan saat mengunduh file CSV.');
  }
};

const PDFDocument = require('pdfkit');

exports.exportPdf = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pengajuan ORDER BY id DESC');

    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="rekap-pengajuan.pdf"');

    doc.pipe(res);

    doc.fontSize(16).text('Rekap Data Pengajuan Kondisi Siswa', { align: 'center' });
    doc.moveDown();

    rows.forEach((row, index) => {
      doc
        .fontSize(11)
        .text(`${index + 1}. ID: ${row.id} | Status: ${row.status || '-'}`);
      doc.moveDown(0.4);
    });

    doc.end();
  } catch (err) {
    console.error('Gagal export PDF:', err);
    if (!res.headersSent) {
      return res.status(500).send('Terjadi kesalahan saat export PDF.');
    }
  }
};