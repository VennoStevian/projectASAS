exports.isAuthenticated = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.redirect('/login');
    }
    next();
};

exports.requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session || !req.session.user) {
            return res.redirect('/login');
        }
        if (req.session.user.role !== role) {
            return res.status(403).send('<h1>403 - Akses Ditolak</h1><p>Anda tidak memiliki hak akses ke halaman ini.</p>');
        }
        next();
    };
};

exports.isPetugas = exports.requireRole('petugas');