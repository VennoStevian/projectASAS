const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireRole } = require('../middlewares/authmiddleware');
const siswaController = require('../controller/siswaController');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `foto-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png'];
        if (allowed.includes(file.mimetype)) {
            return cb(null, true);
        }
        return cb(new Error('Format file harus JPG atau PNG.'));
    }
});

router.use(requireRole('siswa'));
router.get('/dashboard', siswaController.dashboard);
router.get('/form', siswaController.formKondisi);
router.post('/form', upload.single('foto'), siswaController.simpanKondisi);
router.get('/foto', siswaController.lihatFotoSendiri);

module.exports = router;