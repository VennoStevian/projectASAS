const express = require('express');
const router = express.Router();
const petugasController = require('../controller/petugascontroller');
const { isAuthenticated, requireRole } = require('../middlewares/authmiddleware');

router.get('/dashboard', isAuthenticated, requireRole('petugas'), petugasController.dashboard);
router.get('/daftar', isAuthenticated, requireRole('petugas'), petugasController.daftar);
router.get('/detail/:id', isAuthenticated, requireRole('petugas'), petugasController.detail);
router.post('/detail/:id', isAuthenticated, requireRole('petugas'), petugasController.updateDetail);
router.post('/hapus/:id', isAuthenticated, requireRole('petugas'), petugasController.hapus);
router.get('/audit-log', isAuthenticated, requireRole('petugas'), petugasController.auditLog);
router.get('/export-csv', isAuthenticated, requireRole('petugas'), petugasController.exportCsv);
router.get('/export-pdf', isAuthenticated, requireRole('petugas'), petugasController.exportPdf);

module.exports = router;