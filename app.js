const express = require('express');
const session = require('express-session');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const siswaRoutes = require('./routes/siswaRoutes');
const petugasRoutes = require('./routes/petugasroutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'rahasia-smkn8-malang-2026',
    resave: false,
    saveUninitialized: false
}));

// Redirect root ke login
app.get('/', (req, res) => res.redirect('/login'));

app.use('/', authRoutes);
app.use('/siswa', siswaRoutes);
app.use('/petugas', petugasRoutes);

app.listen(3000, () => {
    console.log('Server berjalan di http://localhost:3000');
});