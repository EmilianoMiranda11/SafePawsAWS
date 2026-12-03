const express = require('express');
const router = express.Router();

const {
    register,
    login,
    registerOrganization
} = require('../controllers/auth.controller');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/auth.middleware');

// Cualquier persona puede registrar un nuevo refugio.
// Se genera un UUID y se crea su administrador.
router.post(
    '/register-organization',
    registerOrganization
);

// Solo ADMIN puede registrar colaboradores
// dentro de su propia organización.
router.post(
    '/register',
    authenticateToken,
    authorizeRoles('ADMIN'),
    register
);

// Inicio de sesión
router.post('/login', login);

// Consultar sesión
router.get('/me', authenticateToken, (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'Usuario autenticado correctamente',
        user: req.user
    });
});

module.exports = router;
