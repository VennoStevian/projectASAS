const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');

router.get('/login', authController.formLogin);
router.post('/login', authController.prosesLogin);
router.post('/register', authController.prosesRegister);
router.get('/logout', authController.logout);

module.exports = router;